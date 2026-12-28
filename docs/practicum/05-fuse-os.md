# Lab 5: FUSE (Filesystem in Userspace) & Booting Sistem Operasi

> **Sumber Modul:** Diolah dari [arsitektur-jaringan-komputer/Modul-Sisop — Modul 3 & Modul 4](https://github.com/arsitektur-jaringan-komputer/Modul-Sisop/tree/master/Modul4).

## Capaian Praktikum
1. Memahami mekanisme kerja **FUSE (Filesystem in Userspace)** di atas lapisan VFS kernel Linux.
2. Mampu mengimplementasikan, mengompilasi, melakukan *debugging*, dan me-*mount/unmount* sistem berkas kustom berbasis `libfuse` di C.
3. Memahami alur dasar **OS Booting**, pembuatan *Root Filesystem* minimal, dan emulasi kernel Linux dengan **QEMU**.

---

## 1. Arsitektur FUSE (Filesystem in Userspace)

**FUSE** memungkinkan pengembang membangun sistem berkas kustom sepenuhnya di *user space* tanpa menulis modul kernel yang berisiko memicu *kernel panic*.

<figure>

![Arsitektur FUSE menjembatani VFS kernel dan daemon user space](/images/practicum/fuse-structure.svg)

<figcaption>Alur kerja FUSE: permintaan aplikasi melalui VFS diteruskan oleh modul kernel FUSE (/dev/fuse) ke daemon program user space. Sumber: User:Sven, <a href="https://commons.wikimedia.org/wiki/File:FUSE_structure.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

Keuntungan utama FUSE:
- **Isolasi Kesalahan:** Crash pada program FUSE tidak menjatuhkan kernel.
- **Tanpa Hak Root:** Pengguna biasa dapat melakukan *mount* sistem berkas virtual (mis. SSHFS, enkripsi transparan, atau *cloud drive mount*).
- **Fleksibilitas Pustaka:** Bebas memakai pustaka C/Rust/Python standar di *user space*.

---

## 2. Instalasi `libfuse` & Implementasi Program FUSE

Instalasi pada distribusi berbasis Debian/Ubuntu:
```bash
sudo apt update
sudo apt install -y libfuse-dev pkg-config gcc
```

### Struktur `fuse_operations` & Contoh Passthrough FUSE

Minimal tiga *callback* utama yang harus didefinisikan agar direktori dan isi berkas dapat dibaca:
- `getattr` — mengembalikan atribut metadata (`struct stat`) sebuah path.
- `readdir` — mendaftar isi sebuah direktori.
- `read` — membaca potongan byte dari berkas pada `offset` tertentu.

```c
#define FUSE_USE_VERSION 28
#include <dirent.h>
#include <errno.h>
#include <fcntl.h>
#include <fuse.h>
#include <stdio.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>

static const char *source_dir = "/home/student/Documents";

static void build_path(char fpath[1024], const char *path) {
    snprintf(fpath, 1024, "%s%s", source_dir, path);
}

static int xmp_getattr(const char *path, struct stat *stbuf) {
    char fpath[1024];
    build_path(fpath, path);
    if (lstat(fpath, stbuf) == -1) return -errno;
    return 0;
}

static int xmp_readdir(const char *path, void *buf, fuse_fill_dir_t filler,
                       off_t offset, struct fuse_file_info *fi) {
    (void)offset;
    (void)fi;
    char fpath[1024];
    build_path(fpath, path);

    DIR *dp = opendir(fpath);
    if (!dp) return -errno;

    struct dirent *de;
    while ((de = readdir(dp)) != NULL) {
        struct stat st = {0};
        st.st_ino = de->d_ino;
        st.st_mode = de->d_type << 12;
        if (filler(buf, de->d_name, &st, 0)) break;
    }
    closedir(dp);
    return 0;
}

static int xmp_read(const char *path, char *buf, size_t size, off_t offset,
                    struct fuse_file_info *fi) {
    (void)fi;
    char fpath[1024];
    build_path(fpath, path);

    int fd = open(fpath, O_RDONLY);
    if (fd == -1) return -errno;

    int res = pread(fd, buf, size, offset);
    if (res == -1) res = -errno;
    close(fd);
    return res;
}

static struct fuse_operations xmp_oper = {
    .getattr = xmp_getattr,
    .readdir = xmp_readdir,
    .read    = xmp_read,
};

int main(int argc, char *argv[]) {
    umask(0);
    return fuse_main(argc, argv, &xmp_oper, NULL);
}
```

### Kompilasi, Mounting, Debugging, dan Unmounting

```bash
# Kompilasi dengan pkg-config
gcc -Wall myfuse.c $(pkg-config fuse --cflags --libs) -o myfuse

# Buat direktori mount point dan jalankan (gunakan -f untuk debug foreground!)
mkdir -p /tmp/mnt_fuse
./myfuse -f /tmp/mnt_fuse

# Di terminal lain, verifikasi isi mount point:
ls -la /tmp/mnt_fuse

# Lepas (unmount) setelah selesai:
fusermount -u /tmp/mnt_fuse
```

::: tip Tips Debugging FUSE
Selalu jalankan `./myfuse -f -d /tmp/mnt_fuse` saat pengembangan. Flag `-f` menjaga proses tetap di *foreground* sehingga keluaran `printf()` terlihat, sedangkan `-d` mencetak setiap *callback* FUSE yang dipanggil kernel.
:::

---

## 3. Sekilas Booting Sistem Operasi & Emulasi QEMU

Pada Modul 3 & Modul 4 AJK, mahasiswa juga mengenal bagaimana sistem operasi dimulai dari nol (*bootstrap*):

```mermaid
flowchart LR
    BIOS[BIOS / UEFI Firmware] --> BL["Bootloader (512B MBR / GRUB)"]
    BL --> K["Load Linux Kernel (bzImage)"]
    K --> INIT["Mount initramfs / Root Filesystem"]
    INIT --> PID1["Start /init (PID 1) -> Shell"]
```

Ringkasan tahapan eksperimen emulasi Linux minimal dengan **QEMU**:
1. Menyiapkan citra kernel Linux (`bzImage`) dan *root filesystem* minimal berbasis **BusyBox** (`initramfs.cpio.gz`).
2. Menjalankan kernel secara terisolasi tanpa risiko merusak OS host menggunakan QEMU:
   ```bash
   qemu-system-x86_64 -kernel bzImage -initrd initramfs.cpio.gz \
     -nographic -append "console=ttyS0"
   ```
3. Pada tahap lanjutan (OS minimal x86 16-bit), *bootloader* Assembly 512-byte dengan *boot signature* `0xAA55` memuat kernel C ke memori dan dieksekusi langsung di atas emulator (`qemu` / `bochs`).

## Latihan Mandiri
1. Kembangkan `myfuse.c` di atas agar setiap akses direktori (`readdir`) secara otomatis mencatat *timestamp* dan *path* yang diakses ke berkas `/tmp/fuse_audit.log`.
2. Tambahkan transformasi nama berkas (mis. membalik nama berkas tanpa mengubah ekstensi di dalam direktori berawalan `REV_`).
