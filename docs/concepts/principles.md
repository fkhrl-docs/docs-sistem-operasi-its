# Prinsip-prinsip dalam Sistem Operasi

> **Topik Kurikulum:** `OS/Operating System Principles`

## 1. Dual-Mode Operation & Protection Rings

Agar aplikasi pengguna tidak dapat merusak kernel, membaca memori proses lain, atau mengeksekusi instruksi perangkat keras secara sembarangan, CPU menyediakan mode eksekusi bertingkat berbasis perangkat keras (*mode bit*):

- **User Mode (Ring 3 pada x86):** Aplikasi pengguna berjalan di sini. Instruksi sensitif (*privileged instructions*) seperti mengubah tabel halaman, mematikan interupsi, atau mengakses port I/O langsung akan memicu *trap* (exception) dan dihentikan oleh OS.
- **Kernel Mode / Supervisor Mode (Ring 0 pada x86):** Kernel sistem operasi berjalan dengan akses penuh ke seluruh register, memori fisik, dan perangkat keras.

<figure>

![Protection Rings pada arsitektur x86](/images/concepts/protection-rings.svg)

<figcaption>Hierarki Protection Rings x86 yang memisahkan Kernel (Ring 0) dari Aplikasi (Ring 3). Sumber: Hertzsprung, <a href="https://commons.wikimedia.org/wiki/File:Priv_rings.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

## 2. System Calls & Limited Direct Execution (LDE)

Program di *user mode* meminta layanan kernel melalui **System Call** (misalnya `open()`, `read()`, `write()`, `fork()`, `execve()`, `mmap()`). Mekanisme ini dikenal sebagai **Limited Direct Execution (LDE)**:

1. Aplikasi memanggil fungsi wrapper di pustaka standar (mis. `glibc`).
2. Pustaka mengisi nomor *syscall* dan argumen ke register CPU, lalu mengeksekusi instruksi khusus (`syscall` / `sysenter` / `svc`).
3. CPU berpindah dari **User Mode → Kernel Mode**, menyimpan register proses ke *kernel stack*, dan melompat ke *trap handler* sesuai *Interrupt Descriptor Table (IDT)*.
4. Kernel memvalidasi argumen, menjalankan layanan, lalu mengeksekusi instruksi *return-from-trap* (`sysret` / `iret`) untuk kembali ke **User Mode**.

```mermaid
sequenceDiagram
    participant App as User Process (Ring 3)
    participant CPU as CPU Hardware
    participant Kernel as OS Kernel (Ring 0)
    App->>CPU: syscall (e.g. read)
    CPU->>Kernel: Switch to Ring 0, save regs, jump to trap handler
    Kernel->>Kernel: Validate args & perform I/O
    Kernel->>CPU: sysret (restore regs, switch to Ring 3)
    CPU->>App: Return result in register
```

## 3. Interrupts, Traps, dan Exceptions

| Jenis Event | Sifat | Pemicu | Contoh |
| :--- | :--- | :--- | :--- |
| **Hardware Interrupt** | Asinkron (eksternal) | Perangkat keras melalui PIC/APIC | Timer tick, input keyboard, paket jaringan, disk selesai |
| **Trap (System Call)** | Sinkron (disengaja) | Instruksi khusus dari program | `read()`, `fork()`, `exit()` |
| **Fault / Exception** | Sinkron (tak disengaja) | Kesalahan saat eksekusi instruksi | Page fault, pembagian dengan nol, *segmentation fault* |

::: info Peran Timer Interrupt
*Timer interrupt* periodik menjamin kernel **selalu dapat merebut kembali kendali CPU** dari proses yang sedang berjalan (bahkan jika proses terjebak *infinite loop*), sehingga *preemptive multitasking* dapat bekerja.
:::

## 4. Abstraksi Proses & Process Control Block (PCB)

**Proses** adalah instansiasi program yang sedang dieksekusi beserta seluruh konteksnya:
- **Text segment:** Kode mesin (*instructions*) yang dieksekusi.
- **Data & BSS segment:** Variabel global terinisialisasi dan tidak terinisialisasi.
- **Heap:** Alokasi memori dinamis (`malloc`/`free`, tumbuh ke atas).
- **Stack:** Frame fungsi lokal, parameter, dan *return address* (tumbuh ke bawah).

OS melacak setiap proses melalui struktur data **Process Control Block (PCB)** (pada Linux disebut `struct task_struct`), yang menyimpan:
- `PID` & `PPID`, status proses (*state*), prioritas penjadwalan.
- Konteks register CPU (*Program Counter*, *Stack Pointer*, general registers).
- Pointer tabel halaman (*page table*), tabel *open file descriptors*, kredensial UID/GID, dan informasi akuntansi CPU.

## 5. Daur Hidup Proses (Process Lifecycle)

<figure>

![Diagram transisi state proses](/images/concepts/process-states.svg)

<figcaption>Diagram transisi status proses (New, Ready, Running, Waiting/Blocked, Terminated). Sumber: A3r0, <a href="https://commons.wikimedia.org/wiki/File:Process_states.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (Public Domain).</figcaption>
</figure>

- **New:** Proses baru dibuat dan sedang diinisialisasi PCB-nya.
- **Ready:** Proses siap dieksekusi dan menunggu giliran di *ready queue*.
- **Running:** Instruksi proses sedang dijalankan di core CPU.
- **Waiting / Blocked:** Proses berhenti sementara menunggu kejadian eksternal (mis. I/O disk atau sinyal sinkronisasi).
- **Terminated (Zombie → Reaped):** Proses telah selesai, menunggu *parent* membaca status keluarnya melalui `wait()`/`waitpid()`.

## 6. Context Switching

**Context Switch** adalah prosedur kernel untuk menyimpan keadaan (*register*, *PC*, *SP*) proses aktif `P1` ke PCB-nya dan memuat keadaan proses berikutnya `P2` dari PCB `P2`. Karena tidak mengeksekusi pekerjaan aplikasi secara langsung, *context switch* merupakan *pure overhead* yang dipengaruhi oleh biaya penyimpanan register serta *cold cache* / *TLB flush*.
