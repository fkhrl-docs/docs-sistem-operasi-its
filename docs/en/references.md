# References & Further Reading

This page lists the classic primary Linux systems programming references alongside modern Operating Systems textbooks, official kernel documentation, and source practicum repositories.

## 1. Classic Primary References

1. **Mitchell, M., Oldham, J., & Samuel, A. (2001).** *Advanced Linux Programming*. New Riders Publishing.
   - Core practical reference for Linux processes (`fork`/`exec`), POSIX threads, inter-process communication (pipes, shared memory, semaphores, sockets), and low-level Linux architecture.
2. **Wall, K., Watson, M., & Whitis, M. (1999).** *Linux Programming Unleashed*. Sams Publishing.
   - Covers Linux C system libraries, file and directory manipulation, signals, memory handling, and system utility engineering.
3. **Watson, Devin. (2004).** *Linux Daemon Writing HOWTO*. The Linux Documentation Project (TLDP).
   - Concise classic walkthrough for implementing background Linux daemons (`fork`, `umask`, `setsid`, `chdir`, closing standard file descriptors, and main service loops).

## 2. Modern References (Updated Textbooks & Kernel Docs)

To complement the classic references with contemporary OS architecture (multicore scheduling, EEVDF, CoW file systems, and OS-level containers):

1. **Arpaci-Dusseau, R. H., & Arpaci-Dusseau, A. C. (2023).** *Operating Systems: Three Easy Pieces (OSTEP)*, Version 1.10. Arpaci-Dusseau Books.
   - Freely available online at [pages.cs.wisc.edu/~remzi/OSTEP](https://pages.cs.wisc.edu/~remzi/OSTEP/) — organized around *Virtualization*, *Concurrency*, and *Persistence*.
2. **Silberschatz, A., Galvin, P. B., & Gagne, G. (2018).** *Operating System Concepts* (10th ed.). Wiley.
   - Widely adopted undergraduate textbook covering kernel architecture, CPU scheduling, deadlock, memory management, and Linux/Windows case studies.
3. **Tanenbaum, A. S., & Bos, H. (2023).** *Modern Operating Systems* (5th ed.). Pearson.
   - Deep dive into microkernels, modern file systems, security, virtualization, and distributed operating system design.
4. **Kerrisk, M. (2010).** *The Linux Programming Interface: A Linux and UNIX System Programming Handbook*. No Starch Press.
   - Definitive reference for Linux/POSIX system calls, signals, IPC, Pthreads, and kernel namespaces.
5. **The Linux Kernel Documentation & Man Pages.**
   - [docs.kernel.org](https://docs.kernel.org/) — official upstream Linux kernel docs (VFS, FUSE, cgroups v2, namespaces, EEVDF).
   - [man7.org/linux/man-pages](https://man7.org/linux/man-pages/) — authoritative reference for section 2 (system calls) and section 3 (library calls).

## 3. Practicum & Enrichment Sources

- **Main Practicum Repository (AJK Lab ITS):** [arsitektur-jaringan-komputer/Modul-Sisop](https://github.com/arsitektur-jaringan-komputer/Modul-Sisop) — Bash scripting, Cron, AWK, Processes & Daemons, Threads & Mutexes, IPC (Pipes, Message Queues, Shared Memory), QEMU Booting, and FUSE.
- **Enrichment Repository (KCKS Lab ITS):** [lab-kcks/Modul-Sisop](https://github.com/lab-kcks/Modul-Sisop) — Docker containerization (Virtualization vs. Containerization, Dockerfiles, Docker Compose, Volumes/Bind/tmpfs Mounts, FUSE–Docker integration), plus Samba and RPC.
- **Official Docker & libfuse Documentation:**
  - [docs.docker.com](https://docs.docker.com/)
  - [github.com/libfuse/libfuse](https://github.com/libfuse/libfuse)

## 4. Visual Asset Attribution

All diagrams and illustrations in this site are stored locally under `docs/public/images/` and sourced from **Wikimedia Commons** under open licenses (**Public Domain**, **CC BY-SA 3.0**, **CC BY-SA 4.0**, or **Apache License 2.0**). Author credits and original file links appear directly in each figure caption.
