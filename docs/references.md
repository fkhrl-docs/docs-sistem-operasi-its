# Daftar Referensi (References)

Halaman ini memuat pustaka rujukan utama klasik yang menjadi fondasi praktikum pemrograman sistem Linux, dilengkapi referensi akademik modern serta sumber repositori praktikum dan dokumentasi resmi.

## 1. Referensi Utama Klasik (Classic Primary References)

1. **Mitchell, M., Oldham, J., & Samuel, A. (2001).** *Advanced Linux Programming*. New Riders Publishing.
   - Rujukan inti untuk pemrograman proses (`fork`/`exec`), *POSIX threads*, *inter-process communication* (pipes, shared memory, semaphores, sockets), dan sistem Linux tingkat lanjut.
2. **Wall, K., Watson, M., & Whitis, M. (1999).** *Linux Programming Unleashed*. Sams Publishing.
   - Membahas pustaka C standar Linux, manipulasi berkas & direktori, sinyal, manajemen memori, serta pengembangan utilitas sistem.
3. **Watson, Devin. (2004).** *Linux Daemon Writing HOWTO*. The Linux Documentation Project (TLDP).
   - Panduan ringkas dan klasik langkah demi langkah membangun proses *daemon* di Linux (`fork`, `umask`, `setsid`, `chdir`, penutupan *file descriptor* standar, dan *main loop*).

## 2. Referensi Modern (Modern Textbooks & Kernel Docs)

Sebagai pembaruan terhadap standar sistem operasi dan kernel Linux kontemporer (termasuk *multicore*, EEVDF scheduler, *copy-on-write filesystems*, dan kontainerisasi):

1. **Arpaci-Dusseau, R. H., & Arpaci-Dusseau, A. C. (2023).** *Operating Systems: Three Easy Pieces (OSTEP)*, Version 1.10. Arpaci-Dusseau Books.
   - Tersedia bebas secara daring di [pages.cs.wisc.edu/~remzi/OSTEP](https://pages.cs.wisc.edu/~remzi/OSTEP/) — membagi teori OS ke dalam tiga pilar: *Virtualization*, *Concurrency*, dan *Persistence*.
2. **Silberschatz, A., Galvin, P. B., & Gagne, G. (2018).** *Operating System Concepts* (10th ed.). Wiley.
   - Buku teks standar internasional (*Dinosaur Book*) yang mencakup arsitektur kernel, penjadwalan CPU, *deadlock*, manajemen memori, serta studi kasus Linux dan Windows.
3. **Tanenbaum, A. S., & Bos, H. (2023).** *Modern Operating Systems* (5th ed.). Pearson.
   - Pendalaman mendalam mengenai mikrokernel, sistem berkas modern, keamanan, virtualisasi, dan desain sistem terdistribusi.
4. **Kerrisk, M. (2010).** *The Linux Programming Interface: A Linux and UNIX System Programming Handbook*. No Starch Press.
   - Referensi terlengkap untuk Linux/POSIX *system calls*, *signals*, *epoll*, *IPC*, *POSIX threads*, dan *namespaces*.
5. **The Linux Kernel Documentation & Man Pages.**
   - [docs.kernel.org](https://docs.kernel.org/) — dokumentasi resmi kernel Linux terbaru (VFS, FUSE, cgroups v2, namespaces, EEVDF).
   - [man7.org/linux/man-pages](https://man7.org/linux/man-pages/) — manual resmi *system calls* (section 2) dan *library calls* (section 3).

## 3. Sumber Materi Praktikum & Pengayaan

- **Modul Praktikum Utama (Lab AJK ITS):** [arsitektur-jaringan-komputer/Modul-Sisop](https://github.com/arsitektur-jaringan-komputer/Modul-Sisop) — Bash scripting, Cron, AWK, Proses & Daemon, Thread & Mutex, IPC (Pipe, Message Queue, Shared Memory), Booting QEMU, dan FUSE.
- **Modul Pengayaan (Lab KCKS ITS):** [lab-kcks/Modul-Sisop](https://github.com/lab-kcks/Modul-Sisop) — Docker (Containerization vs Virtualization, Dockerfile, Docker Compose, Volume/Bind/tmpfs Mount, Integrasi FUSE–Docker) serta tambahan Samba & RPC.
- **Dokumentasi Resmi Docker & libfuse:**
  - [docs.docker.com](https://docs.docker.com/)
  - [github.com/libfuse/libfuse](https://github.com/libfuse/libfuse)

## 4. Atribusi Aset Visual

Seluruh gambar dan diagram pada situs dokumentasi ini disimpan secara lokal di `docs/public/images/` dan bersumber dari **Wikimedia Commons** dengan lisensi terbuka (**Public Domain**, **CC BY-SA 3.0**, **CC BY-SA 4.0**, atau **Apache License 2.0**). Atribusi penulis dan tautan halaman berkas asli dicantumkan pada setiap *caption* gambar.
