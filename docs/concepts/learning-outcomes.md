# Capaian Pembelajaran (Learning Outcomes)

Halaman ini merangkum **Capaian Pembelajaran Mata Kuliah (CPMK)** Sistem Operasi beserta pemetaannya ke materi teori, praktikum pemrograman Linux, dan pengayaan Docker.

## Daftar Capaian Pembelajaran

1. **CPMK 1 — Konsep Dasar OS, Proses, & IPC:**
   Mahasiswa mampu memahami dan menerapkan konsep dasar sistem operasi, daur hidup proses, dan komunikasi antar proses (*Inter-Process Communication / IPC*).
2. **CPMK 2 — Sinkronisasi Multiproses & Multithread:**
   Mahasiswa mampu memahami dan menerapkan mekanisme sinkronisasi multiproses dan multithread.
3. **CPMK 3 — Manajemen Memori & Penjadwalan Proses:**
   Mahasiswa mampu memahami dan menerapkan konsep manajemen memori, beberapa algoritma *page replacement*, mekanisme *paging/segmentasi*, serta algoritma penjadwalan proses.
4. **CPMK 4 — Perangkat Keras/Lunak I/O & Sistem Berkas:**
   Mahasiswa mampu memahami keterhubungan perangkat keras I/O dan perangkat lunak I/O serta menerapkan sistem berkas.

## Matriks Pemetaan Materi & Praktikum

| CPMK | Materi Konsep (Teori) | Praktikum & Pengayaan | Kompetensi Terukur |
| :--- | :--- | :--- | :--- |
| **CPMK 1** | [Ringkasan Sistem Operasi](/concepts/overview), [Prinsip Sistem Operasi](/concepts/principles) | [Lab 1: Bash & Cron](/practicum/01-bash-scripting), [Lab 2: Proses & Daemon](/practicum/02-process-daemon), [Lab 4: IPC](/practicum/04-ipc) | Otomatisasi shell, spawning `fork()`/`exec()`, pembuatan daemon Linux, komunikasi via pipe, message queue, dan shared memory |
| **CPMK 2** | [Threads](/concepts/threads), [Konkurensi](/concepts/concurrency) | [Lab 3: Signal & Thread](/practicum/03-signal-thread), [Lab 4: IPC](/practicum/04-ipc) | Membuat multithread POSIX (`pthread`), mencegah *race condition* & *deadlock* dengan mutex/semaphore |
| **CPMK 3** | [Penjadwalan & Penugasan](/concepts/scheduling), [Manajemen Memori](/concepts/memory-management) | [Pengayaan: Docker Dasar](/enrichment/docker-intro) | Analisis Gantt FCFS/SJF/RR/MLFQ, translasi alamat *paging* & TLB, simulasi *page replacement* (FIFO/LRU/OPT/Clock), isolasi *cgroups* |
| **CPMK 4** | [Sistem Berkas & I/O](/concepts/file-systems) | [Lab 5: FUSE & Kernel Dasar](/practicum/05-fuse-os), [Pengayaan: Docker Lab](/enrichment/docker-lab) | Memahami VFS, inode, DMA, implementasi filesystem *user-space* dengan FUSE, manajemen volume & bind mount |

::: tip Alur Evaluasi Mandiri
Pastikan Anda tidak hanya membaca teori, tetapi juga mengompilasi dan menjalankan kode C/Bash pada setiap [Modul Praktikum](/practicum/01-bash-scripting) serta mengeksplorasi [Daftar Referensi](/references) untuk pendalaman lebih lanjut.
:::
