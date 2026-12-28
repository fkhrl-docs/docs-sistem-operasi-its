# Penjadwalan dan Penugasan (Scheduling & Dispatch)

> **Topik Kurikulum:** `OS/Scheduling and Dispatch`

## 1. Scheduler dan Dispatcher

Ketika banyak proses berada di *ready queue*, sistem operasi harus memutuskan proses mana yang memperoleh CPU berikutnya dan berapa lama proses tersebut berjalan:

- **Scheduler (Kebijakan / Policy):** Memilih proses berikutnya dari *ready queue* berdasarkan algoritma penjadwalan.
- **Dispatcher (Mekanisme / Mechanism):** Menyerahkan kendali CPU secara fisik kepada proses terpilih melalui *context switch*, pemindahan ke *user mode*, dan lompat ke *Program Counter* terakhir. Waktu yang dibutuhkan disebut **dispatch latency**.

<figure>

![Transisi antrean penjadwalan dan status proses](/images/concepts/process-states.svg)

<figcaption>Alur penjadwalan proses antara Ready, Running, dan Blocked/Waiting. Sumber: A3r0, <a href="https://commons.wikimedia.org/wiki/File:Process_states.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (Public Domain).</figcaption>
</figure>

### Preemptive vs Non-Preemptive Scheduling
- **Non-Preemptive:** Proses memegang CPU sampai selesai atau secara sukarela melepaskannya (mis. menunggu I/O). Rentan memblokir aplikasi interaktif.
- **Preemptive:** Kernel dapat menginterupsi proses yang sedang berjalan (via *timer interrupt* atau kedatangan proses berprioritas lebih tinggi) dan memindahkannya kembali ke *ready queue*.

## 2. Metrik Evaluasi Penjadwalan

| Metrik | Definisi | Target Optimasi |
| :--- | :--- | :--- |
| **CPU Utilization** | Persentase waktu CPU sibuk mengeksekusi pekerjaan | Maksimalkan |
| **Throughput** | Jumlah proses yang selesai per satuan waktu | Maksimalkan |
| **Turnaround Time** | `T_turnaround = T_completion − T_arrival` | Minimalkan |
| **Waiting Time** | Total waktu proses menunggu di *ready queue* (`T_turnaround − T_burst`) | Minimalkan |
| **Response Time** | `T_response = T_first_run − T_arrival` (krusial untuk sistem interaktif) | Minimalkan |

## 3. Perbandingan Algoritma Penjadwalan CPU

| Algoritma | Sifat | Kelebihan | Kelemahan |
| :--- | :--- | :--- | :--- |
| **FCFS (First-Come, First-Served)** | Non-preemptive | Sederhana, bebas *starvation* | **Convoy Effect** — proses pendek terjebak di belakang proses panjang |
| **SJF (Shortest Job First)** | Non-preemptive | Optimal untuk rata-rata *turnaround time* bila datang bersamaan | Memerlukan estimasi durasi CPU; berisiko *starvation* pada proses panjang |
| **SRTF (Shortest Remaining Time First)** | Preemptive SJF | Optimal secara matematis untuk *turnaround time* | Overhead *preemption* lebih tinggi; rawan *starvation* |
| **Round Robin (RR)** | Preemptive (*time quantum* `q`) | *Response time* sangat baik dan adil untuk interaktif | Jika `q` terlalu kecil → overhead *context switch* tinggi; jika terlalu besar → berubah jadi FCFS |
| **Priority Scheduling** | Preemptive / Non-preemptive | Mendukung layanan kritis / *real-time* | Rawan *starvation* (diatasi dengan **Aging**) dan *priority inversion* (diatasi **Priority Inheritance**) |
| **MLFQ (Multi-Level Feedback Queue)** | Preemptive adaptif | Belajar dari perilaku proses tanpa perlu tahu *burst time* di awal | Parameter jumlah antrean, *quantum*, dan *priority boost* harus disetel cermat |

## 4. Contoh Perhitungan & Visualisasi Gantt

Misalkan 3 proses tiba pada waktu `t = 0`: `P1` (burst = 6), `P2` (burst = 2), `P3` (burst = 4).

```mermaid
gantt
    title Perbandingan Urutan Eksekusi (Burst: P1=6, P2=2, P3=4)
    dateFormat X
    axisFormat %s
    section FCFS (Avg Turnaround = 8.67)
    P1 (0..6) : 0, 6
    P2 (6..8) : 6, 8
    P3 (8..12) : 8, 12
    section SJF (Avg Turnaround = 6.67)
    P2 (0..2) : 0, 2
    P3 (2..6) : 2, 6
    P1 (6..12) : 6, 12
    section Round Robin (q=2)
    P1 : 0, 2
    P2 : 2, 4
    P3 : 4, 6
    P1 : 6, 8
    P3 : 8, 10
    P1 : 10, 12
```

- **FCFS:** Turnaround = `(6 + 8 + 12) / 3 = 8.67`; Avg Response = `(0 + 6 + 8) / 3 = 4.67`.
- **SJF:** Turnaround = `(2 + 6 + 12) / 3 = 6.67` (optimal untuk *turnaround*).
- **Round Robin (`q = 2`):** Avg Response = `(0 + 2 + 4) / 3 = 2.00` (jauh lebih responsif untuk pengguna interaktif!).

## 5. Penjadwalan Modern di Linux (CFS & EEVDF)

- **CFS (Completely Fair Scheduler, Linux 2.6.23–6.5):** Melacak *virtual runtime* (`vruntime`) setiap proses dalam *Red-Black Tree*. Proses dengan `vruntime` terkecil selalu dipilih berikutnya, dengan bobot berdasarkan nilai `nice` (`-20` hingga `+19`).
- **EEVDF (Earliest Eligible Virtual Deadline First, Linux 6.6+):** Penyempurnaan CFS yang menambahkan konsep *virtual deadline* berbasis *time slice* agar beban kerja sensitif latensi (*latency-sensitive*) dilayani lebih konsisten tanpa mengorbankan keadilan jangka panjang.

::: tip Penjadwalan Multiprosesor
Pada sistem *multicore*, scheduler juga harus memperhatikan **processor affinity** (menjaga proses tetap di core yang sama agar L1/L2 cache tetap hangat) serta **load balancing** antar core.
:::
