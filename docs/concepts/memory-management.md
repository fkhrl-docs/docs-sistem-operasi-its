# Manajemen Memori (Memory Management)

> **Topik Kurikulum:** `OS/Memory Management`

## 1. Virtual Memory & Address Space

**Manajemen Memori** bertugas memetakan ruang alamat logis (*virtual address space*) tiap proses ke memori fisik (*RAM*) dan penyimpanan sekunder (*swap*) secara aman dan efisien.

Tiga tujuan utama virtualisasi memori:
1. **Transparency:** Program seolah-olah memiliki memori kontigu yang sangat besar dan privat.
2. **Efficiency:** Translasi alamat harus sangat cepat berkat dukungan perangkat keras (**MMU** & **TLB**).
3. **Protection (Isolation):** Satu proses tidak dapat membaca atau menulis memori milik proses lain maupun kernel.

<figure>

![Pemetaan alamat virtual ke memori fisik dan penyimpanan disk](/images/concepts/virtual-memory.svg)

<figcaption>Pemetaan ruang alamat virtual proses ke frame memori fisik dan swap disk melalui mekanisme virtual memory. Sumber: Ehamberg, <a href="https://commons.wikimedia.org/wiki/File:Virtual_memory.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

## 2. Alokasi Kontigu, Fragmentasi, dan Segmentasi

- **Alokasi Kontigu (Base & Bounds):** Setiap proses menempati satu blok RAM berurutan. Strategi pencarian blok bebas meliputi *First-Fit*, *Best-Fit*, dan *Worst-Fit*.
  - **External Fragmentation:** Total memori bebas cukup, tetapi terpecah menjadi lubang-lubang kecil non-kontigu.
  - **Internal Fragmentation:** Ruang yang dialokasikan ke blok/halaman sedikit lebih besar dari kebutuhan aktual proses.
- **Segmentasi:** Memecah ruang alamat berdasarkan segmen logis (`code`, `heap`, `stack`), masing-masing memiliki *base* dan *limit* tersendiri. Mengurangi pemborosan ruang kosong di antara heap dan stack, namun tetap rentan terhadap *external fragmentation*.

## 3. Paging, Multi-Level Page Table, dan TLB

**Paging** memecah memori virtual menjadi unit berukuran tetap bernama **Page** (umumnya 4 KiB) dan memori fisik menjadi **Frame** berukuran sama. Karena semua ukuran seragam, **external fragmentation sepenuhnya hilang**.

### Translasi Alamat Virtual
Alamat virtual dibagi menjadi dua bagian:
- **VPN (Virtual Page Number):** Indeks ke *Page Table* untuk memperoleh **PFN (Page Frame Number)** beserta bit proteksi (`Present`, `Read/Write`, `User/Supervisor`, `Dirty`, `Accessed`).
- **Offset:** Posisi byte di dalam halaman yang langsung digabungkan ke PFN.

```mermaid
flowchart LR
    VA[Virtual Address: VPN + Offset] --> TLB{TLB Lookup}
    TLB -->|TLB Hit - Fast| PA[Physical Address: PFN + Offset]
    TLB -->|TLB Miss| PT[Walk Multi-Level Page Table in RAM]
    PT -->|Valid PTE| UPDATE[Update TLB] --> PA
    PT -->|Invalid / Not Present| PF[Page Fault Trap to OS Kernel]
```

- **TLB (Translation Lookaside Buffer):** Cache perangkat keras berkecepatan tinggi di dalam MMU yang menyimpan pasangan `(VPN → PFN)` terbaru agar translasi tidak selalu mengakses RAM.
- **Multi-Level Page Table (x86-64: 4-level / 5-level):** Memecah *page table* menjadi pohon hierarkis agar area ruang alamat yang tidak digunakan tidak memakan RAM untuk entri tabel halaman.

## 4. Demand Paging & Page Fault

Pada **Demand Paging**, halaman program tidak dimuat ke RAM sampai benar-benar diakses. Ketika CPU mengakses halaman dengan bit `Present = 0`:
1. MMU membangkitkan **Page Fault** (*trap* ke kernel).
2. Kernel memeriksa apakah alamat valid (jika tidak valid → kirim `SIGSEGV` / *Segmentation Fault*).
3. Kernel memilih frame bebas (atau mengevakuasi halaman korban jika RAM penuh), membaca halaman dari disk/swap, memperbarui *Page Table Entry (PTE)* menjadi valid, lalu mengulang instruksi yang gagal.

## 5. Algoritma Page Replacement

Ketika RAM penuh dan terjadi *page fault*, OS harus memilih halaman korban (*victim page*) untuk diganti:

| Algoritma | Prinsip Pemilihan Korban | Kelebihan | Kekurangan |
| :--- | :--- | :--- | :--- |
| **OPT (Belady's Optimal)** | Mengganti halaman yang paling lama tidak akan dipakai di masa depan | Jumlah *page fault* minimum secara teoritis (*benchmark*) | Tidak dapat diimplementasikan secara nyata (butuh pengetahuan masa depan) |
| **FIFO (First-In, First-Out)** | Mengganti halaman yang paling awal masuk RAM | Sangat sederhana | Mengabaikan frekuensi pakai; rentan **Belady's Anomaly** (menambah frame justru menambah *page fault*) |
| **LRU (Least Recently Used)** | Mengganti halaman yang paling lama tidak diakses | Mendekati OPT berkat *temporal locality*; bebas Belady's Anomaly | Mahal jika diimplementasikan eksak di perangkat keras pada setiap akses memori |
| **Clock (Second-Chance)** | Daftar melingkar dengan bit `Referenced (R)`; jika `R=1`, reset `R=0` dan lewati; jika `R=0`, evakuasi | Aproksimasi LRU yang sangat cepat dan praktis dipakai di OS nyata | Sedikit kurang akurat dibanding LRU murni |

::: warning Thrashing & Working Set
**Thrashing** terjadi ketika total kebutuhan halaman aktif seluruh proses (*working set*) melebihi kapasitas RAM fisik. CPU menghabiskan hampir seluruh waktunya untuk melakukan *paging/swap* keluar-masuk disk sehingga throughput sistem anjlok drastis. Solusinya adalah mengontrol *degree of multiprogramming*, *working-set admission control*, atau *Out-Of-Memory (OOM) Killer* di Linux.
:::
