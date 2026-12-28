# Threads dalam Sistem Operasi

> **Topik Kurikulum:** `OS/Threads`

## 1. Pengertian Thread

**Thread** (*Lightweight Process / LWP*) adalah unit eksekusi terkecil yang dapat dijadwalkan oleh CPU di dalam sebuah proses. Satu proses dapat memiliki satu thread (*single-threaded*) atau banyak thread (*multithreaded*) yang berjalan secara konkuren maupun paralel pada sistem *multicore*.

<figure>

![Struktur proses multithreaded dengan sumber daya bersama dan privat](/images/concepts/multithreaded-process.svg)

<figcaption>Perbandingan proses single-threaded dan multithreaded: kode, data, dan file dibagi bersama, sedangkan register dan stack bersifat privat per thread. Sumber: Cburnett, <a href="https://commons.wikimedia.org/wiki/File:Multithreaded_process.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

## 2. Sumber Daya Bersama vs Privat dalam Proses Multithreaded

| Kategori | Dibagi Bersama (Shared) | Privat per Thread (Private) |
| :--- | :--- | :--- |
| **Memori** | *Code segment*, *Data/BSS segment*, *Heap* | **Stack** (variabel lokal & *call frame*), *Thread-Local Storage (TLS)* |
| **Status CPU** | — | **Program Counter (PC)**, **Stack Pointer (SP)**, *CPU registers* |
| **Konteks OS** | *Open file descriptors*, *PID*, *current working directory*, *signal handlers* | **Thread ID (TID)**, *signal mask*, `errno` |

## 3. Manfaat Multithreading

1. **Responsiveness:** Aplikasi UI atau server tetap responsif saat satu thread menunggu operasi I/O yang lambat.
2. **Resource Sharing:** Thread berbagi *address space* yang sama secara alami tanpa perlu overhead IPC seperti *pipe* atau *shared memory*.
3. **Economy:** Pembuatan dan *context switch* thread jauh lebih murah dibanding proses karena tidak perlu menyalin atau mengganti *page table* (TLB tetap hangat).
4. **Scalability:** Thread dapat dieksekusi secara paralel di beberapa core CPU secara simultan.

## 4. User-Level Threads vs Kernel-Level Threads

| Aspek | User-Level Threads (ULT) | Kernel-Level Threads (KLT) |
| :--- | :--- | :--- |
| **Manajemen** | Dikelola pustaka di *user space* tanpa pengetahuan kernel | Dikelola langsung oleh kernel OS |
| **Kecepatan Switch** | Sangat cepat (tanpa *mode switch* ke kernel) | Lebih lambat (memerlukan *syscall* & *kernel context switch*) |
| **Paralelisme Multicore** | Tidak otomatis (kernel hanya melihat 1 proses) | Penuh — kernel menjadwalkan tiap thread ke core berbeda |
| **Blocking System Call** | Satu thread *block* dapat memblokir seluruh proses | Thread lain dalam proses yang sama tetap berjalan |

## 5. Model Pemetaan Multithreading

```mermaid
flowchart TB
    subgraph M1["Many-to-One (N:1)"]
        U1[User Thread 1] --> K1[Single Kernel Thread]
        U2[User Thread 2] --> K1
    end
    subgraph O1["One-to-One (1:1) — Linux NPTL"]
        U3[User Thread 1] --> K2[Kernel Thread 1]
        U4[User Thread 2] --> K3[Kernel Thread 2]
    end
    subgraph MN["Many-to-Many (M:N) — Go Goroutines"]
        U5[User Task 1] --> K4[Kernel Thread A]
        U6[User Task 2] --> K4
        U7[User Task 3] --> K5[Kernel Thread B]
    end
```

- **Many-to-One (N:1):** Banyak *user thread* dipetakan ke 1 *kernel thread*. Sederhana tetapi tidak memanfaatkan *multicore*.
- **One-to-One (1:1):** Setiap *user thread* memiliki 1 *kernel thread*. Digunakan oleh **Linux (NPTL / `clone()`)** dan **Windows**.
- **Many-to-Many (M:N):** Memetakan banyak *user-level task* (*green threads* / *goroutines* / *async tasks*) ke sejumlah *kernel threads* yang lebih kecil secara dinamis.

## 6. Implementasi di Linux & POSIX Threads (Pthreads)

Di kernel Linux, proses dan thread sama-sama direpresentasikan sebagai `struct task_struct` dan dibuat menggunakan *system call* `clone()` dengan flag berbagi ruang alamat (`CLONE_VM | CLONE_FS | CLONE_FILES | CLONE_SIGHAND | CLONE_THREAD`).

Pada sisi pemrograman C, standar **POSIX Threads (`<pthread.h>`)** menyediakan antarmuka portabel:
- `pthread_create()` — membuat thread baru.
- `pthread_join()` — menunggu thread selesai dan mengambil nilai kembaliannya.
- `pthread_detach()` — memisahkan thread agar sumber dayanya otomatis dibersihkan saat selesai.
- `pthread_exit()` — mengakhiri thread secara eksplisit.

::: warning Risiko Thread Safety
Karena seluruh thread berbagi *heap* dan variabel global, akses bersamaan tanpa sinkronisasi (*mutex*, *atomic*, atau *semaphore*) akan memicu **race condition** dan kerusakan data. Bahasan detail tersedia di [Konkurensi](/concepts/concurrency) dan [Lab 3: Signal & Thread](/practicum/03-signal-thread).
:::
