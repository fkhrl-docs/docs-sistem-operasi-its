# Lab 5: FUSE (Filesystem in Userspace) & Minimal OS Booting

> **Source Modules:** Adapted from [arsitektur-jaringan-komputer/Modul-Sisop — Modules 3 & 4](https://github.com/arsitektur-jaringan-komputer/Modul-Sisop/tree/master/Modul4).

## Lab Objectives
1. Understand how **FUSE (Filesystem in Userspace)** bridges the Linux VFS layer with a user-space daemon.
2. Implement, compile, debug, mount, and unmount a custom `libfuse` filesystem in C.
3. Understand the **OS Boot Sequence**, minimal root filesystem creation, and kernel emulation with **QEMU**.

---

## 1. FUSE Architecture

**FUSE** lets developers implement fully functional custom file systems entirely in user space—avoiding kernel-mode complexity and preventing kernel panics from filesystem bugs.

<figure>

![FUSE architecture bridging kernel VFS and user-space daemon](/images/practicum/fuse-structure.svg)

<figcaption>FUSE request flow: user VFS system calls are routed by the kernel FUSE module (/dev/fuse) to a user-space filesystem daemon. Source: User:Sven, <a href="https://commons.wikimedia.org/wiki/File:FUSE_structure.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

Key advantages of FUSE:
- **Fault Isolation:** A crash in your FUSE binary never crashes the OS kernel.
- **Unprivileged Mounts:** Regular users can mount virtual filesystems (SSHFS, encrypted overlays, cloud drive mounts).
- **Rich Ecosystem:** Full access to standard C/Rust/Python libraries in user space.

---

## 2. Installing `libfuse` & Writing a FUSE Filesystem

Install development headers on Debian/Ubuntu:
```bash
sudo apt update
sudo apt install -y libfuse-dev pkg-config gcc
```

### `fuse_operations` & Minimal Passthrough Example

At minimum, implement three callbacks to browse and read files:
- `getattr` — populates file metadata (`struct stat`) for a given path.
- `readdir` — lists directory entries via the `filler` callback.
- `read` — reads requested bytes at a given file `offset`.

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

### Compiling, Mounting, Debugging, and Unmounting

```bash
# Compile using pkg-config flags
gcc -Wall myfuse.c $(pkg-config fuse --cflags --libs) -o myfuse

# Create a mount point and run in foreground (-f) for debugging
mkdir -p /tmp/mnt_fuse
./myfuse -f /tmp/mnt_fuse

# In another terminal, inspect the mounted view:
ls -la /tmp/mnt_fuse

# Safely unmount when done:
fusermount -u /tmp/mnt_fuse
```

::: tip FUSE Debugging Tip
Always launch with `./myfuse -f -d /tmp/mnt_fuse` during development: `-f` keeps the daemon in the foreground so `printf()` logs appear immediately, and `-d` prints every kernel FUSE request.
:::

---

## 3. OS Boot Sequence & QEMU Emulation Overview

Modules 3 & 4 also introduce how an operating system bootstraps from power-on to an interactive shell:

```mermaid
flowchart LR
    BIOS[BIOS / UEFI Firmware] --> BL["Bootloader (512B MBR / GRUB)"]
    BL --> K["Load Linux Kernel (bzImage)"]
    K --> INIT["Mount initramfs / Root Filesystem"]
    INIT --> PID1["Start /init (PID 1) -> Shell"]
```

Key workflow for booting a minimal Linux environment in **QEMU**:
1. Prepare a Linux kernel image (`bzImage`) alongside a minimal **BusyBox** `initramfs.cpio.gz`.
2. Boot safely inside QEMU without modifying the host OS:
   ```bash
   qemu-system-x86_64 -kernel bzImage -initrd initramfs.cpio.gz \
     -nographic -append "console=ttyS0"
   ```
3. For bare-metal OS experiments, a 512-byte x86 Assembly bootloader ending in magic bytes `0xAA55` loads a minimal C kernel into memory for execution inside `qemu` or `bochs`.

## Practice Exercises
1. Extend `myfuse.c` to log every directory access (`readdir`) with a formatted timestamp into `/tmp/fuse_audit.log`.
2. Implement a virtual filename transformation rule (e.g., reversing filenames while preserving extensions inside directories prefixed with `REV_`).
