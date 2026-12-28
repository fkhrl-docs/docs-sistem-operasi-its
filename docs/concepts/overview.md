# Ringkasan Sistem Operasi

> **Topik Kurikulum:** `OS/Overview of Operating Systems`

## 1. Peran dan Definisi Sistem Operasi

**Sistem Operasi (Operating System / OS)** adalah perangkat lunak sistem inti yang menjembatani perangkat keras komputer (*hardware*) dengan program aplikasi dan pengguna. Tanpa sistem operasi, setiap aplikasi harus mengatur alokasi CPU, memori fisik, driver disk, dan perangkat I/O secara manual.

Secara fundamental, sistem operasi menjalankan dua peran besar:

1. **Extended Machine (Abstraksi / Virtualisasi):** Menyajikan antarmuka bersih seperti *process*, *address space*, *file*, dan *socket* di atas kompleksitas register, interupsi, dan controller perangkat keras.
2. **Resource Manager (Manajer Sumber Daya):** Mengatur pembagian waktu (CPU scheduling) dan ruang (RAM, disk) secara adil, aman, dan efisien antar banyak program yang berjalan bersamaan (*multiplexing*).

<figure>

![Penempatan Sistem Operasi dalam lapisan komputer](/images/concepts/os-placement.svg)

<figcaption>Posisi Sistem Operasi sebagai perantara antara perangkat keras dan aplikasi. Sumber: Golftheman, <a href="https://commons.wikimedia.org/wiki/File:Operating_system_placement.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

## 2. Fungsi Utama Sistem Operasi

| Subsistem | Tanggung Jawab Utama | Mekanisme Kunci |
| :--- | :--- | :--- |
| **Manajemen Proses** | Membuat, menjadwalkan, menghentikan proses, serta menyediakan IPC dan sinkronisasi | `fork()`, `exec()`, PCB, context switch |
| **Manajemen Memori** | Melacak alokasi RAM, mengisolasi ruang alamat, dan mengelola *virtual memory* | Paging, TLB, page fault handler, swap |
| **Manajemen Penyimpanan & Berkas** | Abstraksi blok disk menjadi berkas/direktori, kontrol akses, dan konsistensi data | VFS, inode, superblock, journaling |
| **Manajemen I/O** | Menyediakan antarmuka seragam terhadap perangkat blok dan karakter | Device driver, DMA, buffering, interrupt |
| **Proteksi & Keamanan** | Mengisolasi proses pengguna dari kernel dan antar pengguna | Dual-mode CPU, UID/GID, permission, SELinux |

## 3. Evolusi Sistem Operasi

1. **Serial Processing (1940-an–1950-an):** Program dijalankan satu per satu langsung pada perangkat keras tanpa OS.
2. **Simple Batch Systems:** Pekerjaan (*jobs*) dikumpulkan dalam batch menggunakan *resident monitor* untuk mengurangi waktu setup.
3. **Multiprogramming:** Beberapa program dimuat bersamaan di memori; saat satu program menunggu I/O, CPU berpindah ke program lain agar utilisasi tinggi.
4. **Time-Sharing (Multitasking):** CPU berpindah sangat cepat antar proses (*time quantum*), memberi ilusi interaktif simultan bagi banyak pengguna (awal lahirnya UNIX).
5. **Sistem Modern:** Mendukung *Symmetric Multiprocessing (SMP)*, virtualisasi (*hypervisor*), kontainerisasi (Linux namespaces & cgroups), sistem terdistribusi, serta OS mobile dan *embedded/real-time*.

## 4. Arsitektur Kernel Sistem Operasi

<figure>

![Perbandingan struktur kernel monolitik, mikrokernel, dan hibrida](/images/concepts/kernel-architecture.svg)

<figcaption>Perbandingan arsitektur kernel Monolitik, Mikrokernel, dan Hibrida. Sumber: Golftheman, <a href="https://commons.wikimedia.org/wiki/File:OS-structure2.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (Public Domain).</figcaption>
</figure>

| Arsitektur | Karakteristik | Kelebihan | Kekurangan | Contoh |
| :--- | :--- | :--- | :--- | :--- |
| **Monolithic Kernel** | Seluruh layanan OS (scheduler, VFS, jaringan, driver) berjalan di *kernel space* | Performa sangat tinggi (komunikasi langsung via pemanggilan fungsi) | Bug pada satu driver dapat memicu *kernel panic* | Linux, FreeBSD |
| **Microkernel** | Hanya fungsi minimal (IPC, scheduling dasar, manajemen memori inti) di *kernel space*; driver & FS di *user space* | Isolasi kesalahan tinggi, mudah diuji dan diperluas | Overhead performa akibat banyak *context switch* dan pesan IPC | MINIX 3, QNX, seL4 |
| **Hybrid Kernel** | Menggabungkan modularitas mikrokernel dengan penempatan beberapa layanan kritis di *kernel space* | Keseimbangan performa dan modularitas | Kompleksitas desain internal lebih tinggi | Windows NT, macOS (XNU) |
| **Exokernel** | Mengekspos akses perangkat keras mentah secara aman ke *library OS* di *user space* | Optimasi spesifik aplikasi yang ekstrem | Pengembangan aplikasi/library OS lebih kompleks | MIT Exokernel |

## 5. Alur Interaksi Aplikasi dan Kernel

```mermaid
flowchart LR
    U[User Application] -->|System Call / Trap| SC[System Call Interface]
    SC --> K[Kernel Subsystems: Process / Memory / VFS / Network]
    K --> D[Device Drivers]
    D --> H[Hardware: CPU, RAM, Disk, NIC]
    H -->|Hardware Interrupt| K
```

::: tip Ringkasan Kunci
Sistem operasi modern bertindak sebagai **virtualizer** (memberikan CPU, memori, dan penyimpanan virtual bagi setiap proses) sekaligus **arbiter** yang menjamin keadilan, isolasi, dan persistensi data.
:::
