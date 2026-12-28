# Lab 4: Inter-Process Communication (Pipe, Message Queue & Shared Memory)

> **Sumber Modul:** Diolah dari [arsitektur-jaringan-komputer/Modul-Sisop — Modul 2](https://github.com/arsitektur-jaringan-komputer/Modul-Sisop/tree/master/Modul2) dan [lab-kcks/Modul-Sisop — Modul 3](https://github.com/lab-kcks/Modul-Sisop/tree/main/Modul-3).

## Capaian Praktikum
1. Memahami model komunikasi antar proses (*Message Passing* vs *Shared Memory*).
2. Mampu mengimplementasikan **Unnamed Pipe**, **Named Pipe (FIFO)**, **System V Message Queue**, dan **Shared Memory** di C.
3. Mampu memeriksa dan membersihkan objek IPC kernel menggunakan `ipcs` dan `ipcrm`.

---

## 1. Perbandingan Mekanisme IPC di Linux

| Mekanisme | Relasi Proses | Model Data | Kecepatan | Sinkronisasi Bawaan |
| :--- | :--- | :--- | :--- | :--- |
| **Unnamed Pipe (`pipe`)** | Parent–Child (berelasi) | Byte stream satu arah | Tinggi | Ya (blocking read/write) |
| **Named Pipe (`mkfifo`)** | Proses independen (lokal) | Byte stream FIFO di FS | Tinggi | Ya (blocking open/read) |
| **Message Queue (`msgget`)** | Proses independen (lokal) | Paket pesan terstruktur + `mtype` | Sedang–Tinggi | Ya (dikelola kernel) |
| **Shared Memory (`shmget`)** | Proses independen (lokal) | Akses RAM bersama langsung | **Tercepat** (zero-copy) | **Tidak** (butuh semaphore/mutex) |
| **Sockets (`socket`)** | Lokal (UNIX) atau Jaringan (TCP/UDP) | Stream / Datagram dua arah | Sedang | Ya (kernel buffer) |

---

## 2. Unnamed Pipe (`pipe()`) & Named Pipe (`mkfifo()`)

`pipe(int fd[2])` membuat dua *file descriptor*: `fd[0]` untuk **read** dan `fd[1]` untuk **write**.

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    int fd[2];
    if (pipe(fd) == -1) {
        perror("pipe");
        exit(EXIT_FAILURE);
    }

    pid_t pid = fork();
    if (pid == 0) {
        // Child: baca dari pipe
        close(fd[1]);
        char buf[128] = {0};
        read(fd[0], buf, sizeof(buf) - 1);
        printf("[Child] Menerima pesan: %s\n", buf);
        close(fd[0]);
    } else {
        // Parent: tulis ke pipe
        close(fd[0]);
        const char *msg = "Halo dari Parent melalui Pipe!";
        write(fd[1], msg, strlen(msg) + 1);
        close(fd[1]);
        wait(NULL);
    }
    return 0;
}
```

Untuk proses yang tidak saling berelasi, buat berkas FIFO bernama dengan `mkfifo("/tmp/myfifo", 0666)` lalu buka menggunakan `open()` seperti berkas biasa.

---

## 3. System V Message Queue

Message Queue menyimpan pesan berlabel tipe (`long mesg_type`) di dalam antrean kernel sehingga pengirim dan penerima tidak harus aktif pada saat yang sama.

```mermaid
flowchart LR
    S[Sender Process] -->|msgsnd| Q[(Kernel Message Queue)]
    Q -->|msgrcv mtype=1| R[Receiver Process]
```

### Program Pengirim (`msg_sender.c`)
```c
#include <stdio.h>
#include <string.h>
#include <sys/ipc.h>
#include <sys/msg.h>

struct mesg_buffer {
    long mesg_type;
    char mesg_text[100];
};

int main(void) {
    key_t key = ftok("/tmp", 65);
    int msgid = msgget(key, 0666 | IPC_CREAT);

    struct mesg_buffer msg;
    msg.mesg_type = 1;
    printf("Masukkan pesan: ");
    fgets(msg.mesg_text, sizeof(msg.mesg_text), stdin);

    msgsnd(msgid, &msg, sizeof(msg.mesg_text), 0);
    printf("Pesan terkirim: %s", msg.mesg_text);
    return 0;
}
```

### Program Penerima (`msg_receiver.c`)
```c
#include <stdio.h>
#include <sys/ipc.h>
#include <sys/msg.h>

struct mesg_buffer {
    long mesg_type;
    char mesg_text[100];
};

int main(void) {
    key_t key = ftok("/tmp", 65);
    int msgid = msgget(key, 0666 | IPC_CREAT);

    struct mesg_buffer msg;
    msgrcv(msgid, &msg, sizeof(msg.mesg_text), 1, 0);
    printf("Pesan diterima: %s", msg.mesg_text);

    // Hapus message queue dari kernel
    msgctl(msgid, IPC_RMID, NULL);
    return 0;
}
```

---

## 4. Shared Memory (`shmget` / `shmat`)

**Shared Memory** adalah mekanisme IPC tercepat karena kernel memetakan *frame* RAM fisik yang sama ke *virtual address space* beberapa proses secara langsung tanpa menyalin data bolak-balik lewat kernel.

<figure>

![Mekanisme pemetaan Shared Memory antar dua proses](/images/practicum/shared-memory-ipc.svg)

<figcaption>Ilustrasi Shared Memory IPC: segmen memori fisik yang sama dipetakan ke ruang alamat virtual dua proses independen. Sumber: Khazadum &amp; Stannered, <a href="https://commons.wikimedia.org/wiki/File:Shared_memory.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

### Proses 1 — Writer (`shm_writer.c`)
```c
#include <stdio.h>
#include <sys/ipc.h>
#include <sys/shm.h>
#include <unistd.h>

int main(void) {
    key_t key = 1234;
    int shmid = shmget(key, sizeof(int), IPC_CREAT | 0666);
    int *shared_val = (int *)shmat(shmid, NULL, 0);

    *shared_val = 10;
    printf("[Writer] Nilai awal: %d\n", *shared_val);

    sleep(5); // Beri waktu bagi Reader untuk mengubah nilai

    printf("[Writer] Nilai setelah diubah Reader: %d\n", *shared_val);
    shmdt(shared_val);
    shmctl(shmid, IPC_RMID, NULL);
    return 0;
}
```

### Proses 2 — Reader/Modifier (`shm_reader.c`)
```c
#include <stdio.h>
#include <sys/ipc.h>
#include <sys/shm.h>

int main(void) {
    key_t key = 1234;
    int shmid = shmget(key, sizeof(int), 0666);
    int *shared_val = (int *)shmat(shmid, NULL, 0);

    printf("[Reader] Membaca nilai: %d\n", *shared_val);
    *shared_val = 30;
    printf("[Reader] Nilai diperbarui menjadi: %d\n", *shared_val);

    shmdt(shared_val);
    return 0;
}
```

## 5. Manajemen Objek IPC di Terminal

Objek System V IPC tetap bertahan di kernel sampai dihapus secara eksplisit (`IPC_RMID`) atau komputer di-reboot. Gunakan utilitas berikut untuk inspeksi dan pembersihan:

```bash
ipcs -a           # Tampilkan semua Shared Memory, Message Queue, dan Semaphore aktif
ipcrm -m <shmid>  # Hapus segmen shared memory yang tertinggal
ipcrm -q <msgid>  # Hapus message queue yang tertinggal
```
