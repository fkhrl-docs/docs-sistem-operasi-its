# Lab 2: Proses, `fork`/`exec`, dan Linux Daemon

> **Sumber Modul:** Diolah dari [arsitektur-jaringan-komputer/Modul-Sisop — Modul 2](https://github.com/arsitektur-jaringan-komputer/Modul-Sisop/tree/master/Modul2) dan *Linux Daemon Writing HOWTO* (Devin Watson, 2004).

## Capaian Praktikum
1. Memahami identitas proses (`PID`, `PPID`, `UID`) dan pemantauan proses di Linux (`ps`, `pstree`, `jobs`).
2. Mampu membuat dan mengoordinasikan proses anak di C menggunakan `fork()`, keluarga `exec*()`, serta `wait()`/`waitpid()`.
3. Membedakan *Zombie Process*, *Orphan Process*, dan mampu membangun **Linux Daemon** yang stabil di latar belakang.

---

## 1. Inspeksi Proses di Linux

Setiap proses yang berjalan dikelola oleh subsistem *process management* di dalam kernel Linux.

<figure>

![Peta arsitektur subsistem kernel Linux termasuk manajemen proses](/images/practicum/linux-architecture.svg)

<figcaption>Peta arsitektur kernel Linux yang menunjukkan interaksi system call, manajemen proses, memori, dan VFS. Sumber: Constantine Shulyupin, <a href="https://commons.wikimedia.org/wiki/File:Linux_kernel_map.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 4.0).</figcaption>
</figure>

Perintah inspeksi proses yang wajib dikuasai:
```bash
ps aux              # Daftar seluruh proses beserta CPU/RAM/TTY/CMD
pstree -p           # Hierarki parent-child proses beserta PID
pgrep -af daemon    # Cari proses berdasarkan nama perintah
```

Di bahasa C, identitas proses diambil melalui `<unistd.h>`:
- `getpid()` — mengembalikan **PID** proses saat ini.
- `getppid()` — mengembalikan **Parent PID (PPID)**.
- `getuid()` — mengembalikan **User ID (UID)** pemilik proses.

---

## 2. Spawning Proses: `fork()`, `exec()`, dan `wait()`

```mermaid
flowchart TD
    P["Parent Process (PID=100)"] -->|fork()| P2["Parent: pid = 101 > 0"]
    P -->|fork()| C["Child (PID=101): pid = 0"]
    C -->|execv('/bin/mkdir', argv)| M["Child image diganti /bin/mkdir"]
    M -->|exit(0)| W
    P2 -->|waitpid(101, &status, 0)| W["Parent lanjut setelah Child selesai"]
```

- **`fork()`** menduplikasi proses pemanggil (memanfaatkan *Copy-on-Write* di Linux). Nilai balik: `< 0` (gagal), `0` (di dalam *child*), atau `> 0` (PID *child* di dalam *parent*).
- **`execv()` / `execvp()`** mengganti seluruh citra memori proses saat ini dengan program baru. Baris kode setelah `exec*()` hanya dieksekusi jika `exec` gagal.
- **`wait()` / `waitpid()`** menahan *parent* sampai *child* selesai agar urutan eksekusi terjaga dan mencegah *zombie process*.

### Contoh Program C: `fork` + `execv` + `waitpid`

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    pid_t child_id = fork();
    int status;

    if (child_id < 0) {
        perror("fork failed");
        exit(EXIT_FAILURE);
    }

    if (child_id == 0) {
        // Child process: buat direktori kerja
        char *argv[] = {"mkdir", "-p", "workspace_lab2", NULL};
        execv("/bin/mkdir", argv);
        perror("execv mkdir failed");
        _exit(EXIT_FAILURE);
    } else {
        // Parent process: tunggu child selesai sebelum membuat berkas di dalamnya
        waitpid(child_id, &status, 0);
        if (WIFEXITED(status) && WEXITSTATUS(status) == 0) {
            char *argv[] = {"touch", "workspace_lab2/report.txt", NULL};
            execv("/usr/bin/touch", argv);
            perror("execv touch failed");
            exit(EXIT_FAILURE);
        }
    }
    return 0;
}
```

Kompilasi & jalankan:
```bash
gcc -Wall -Wextra fork_exec_demo.c -o fork_exec_demo
./fork_exec_demo && ls -la workspace_lab2
```

---

## 3. Jenis Proses Khusus: Zombie, Orphan, dan Daemon

| Jenis Proses | Penyebab & Perilaku | Dampak / Penanganan |
| :--- | :--- | :--- |
| **Zombie (`Z`)** | *Child* sudah `exit()`, tetapi *parent* belum memanggil `wait()` untuk membaca *exit status*-nya | Entri PCB di tabel proses kernel belum dilepas; atasi dengan `waitpid()` atau handler `SIGCHLD` |
| **Orphan** | *Parent* berakhir lebih dulu sementara *child* masih berjalan | Otomatis diadopsi oleh proses `init`/`systemd` (PID 1) yang akan memanennya saat selesai |
| **Daemon** | Proses latar belakang yang terlepas dari *controlling terminal* dan berjalan terus-menerus | Melayani tugas sistem berkala (mis. `sshd`, `cron`, logging service) |

---

## 4. Membangun Linux Daemon (6 Langkah Standar)

Mengacu pada *Linux Daemon Writing HOWTO*, berikut 6 langkah standar membangun daemon di C:

1. **`fork()` & hentikan parent:** Agar proses berjalan di *background* dan bukan *process group leader*.
2. **`umask(0)`:** Mengatur ulang *file mode creation mask* agar daemon dapat mengatur izin berkas sendiri.
3. **`setsid()`:** Membuat *Session ID (SID)* baru sehingga proses sepenuhnya terlepas dari terminal (*controlling TTY*).
4. **`chdir("/")`:** Berpindah ke direktori root agar daemon tidak mengunci direktori yang mungkin akan di-*unmount*.
5. **Tutup *file descriptor* standar:** Tutup `STDIN_FILENO`, `STDOUT_FILENO`, dan `STDERR_FILENO` (atau arahkan ke `/dev/null`).
6. **Main loop periodik:** Jalankan logika layanan di dalam `while (1)` disertai `sleep()` agar tidak memakan 100% CPU.

### Template Daemon C Lengkap

```c
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/stat.h>
#include <sys/types.h>
#include <time.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();
    if (pid < 0) exit(EXIT_FAILURE);
    if (pid > 0) exit(EXIT_SUCCESS); // 1. Akhiri parent

    umask(0);                        // 2. Reset file mode mask

    pid_t sid = setsid();            // 3. Buat session baru (lepas terminal)
    if (sid < 0) exit(EXIT_FAILURE);

    if (chdir("/") < 0)              // 4. Ubah working directory ke root
        exit(EXIT_FAILURE);

    // 5. Tutup standard file descriptors
    close(STDIN_FILENO);
    close(STDOUT_FILENO);
    close(STDERR_FILENO);

    // 6. Main daemon loop: catat heartbeat tiap 10 detik
    while (1) {
        FILE *fp = fopen("/tmp/heartbeat_daemon.log", "a");
        if (fp != NULL) {
            time_t now = time(NULL);
            fprintf(fp, "[PID %d] Daemon alive at %s", getpid(), ctime(&now));
            fclose(fp);
        }
        sleep(10);
    }

    return 0;
}
```

Kompilasi, uji, dan hentikan daemon:
```bash
gcc -Wall daemon_demo.c -o daemon_demo
./daemon_demo
ps aux | grep daemon_demo
tail -f /tmp/heartbeat_daemon.log
# Hentikan daemon setelah pengujian:
pkill daemon_demo
```

::: warning Jangan Lupa Menghentikan Daemon Uji!
Karena daemon terlepas dari terminal, menutup jendela terminal **tidak** akan menghentikan daemon. Selalu verifikasi dengan `ps aux | grep daemon_demo` dan hentikan menggunakan `kill <PID>` atau `pkill daemon_demo`.
:::
