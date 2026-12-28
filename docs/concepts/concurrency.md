# Konkurensi dalam Sistem Operasi

> **Topik Kurikulum:** `OS/Concurrency`

## 1. Konkurensi, Race Condition, dan Critical Section

**Konkurensi** (*concurrency*) adalah kemampuan sistem mengelola beberapa alur eksekusi yang progresnya saling tumpang tindih (*interleaved* maupun *parallel*). Masalah muncul ketika dua atau lebih thread/proses mengakses dan memodifikasi data bersama tanpa koordinasi:

- **Race Condition:** Hasil akhir program bergantung pada urutan penjadwalan thread yang tidak deterministik (contoh: `counter++` terpecah menjadi tiga instruksi mesin `LOAD → ADD → STORE`).
- **Critical Section:** Bagian kode yang mengakses sumber daya bersama (*shared resource*) dan hanya boleh dieksekusi oleh **satu** thread pada satu waktu.

Solusi *Critical Section Problem* harus memenuhi 3 syarat:
1. **Mutual Exclusion:** Maksimal satu thread berada di dalam *critical section* pada saat yang sama.
2. **Progress:** Jika tidak ada thread di *critical section*, pemilihan thread berikutnya tidak boleh tertunda tanpa batas.
3. **Bounded Waiting:** Ada batas pasti berapa kali thread lain dapat masuk sebelum permintaan suatu thread dilayani (mencegah *starvation*).

## 2. Primitif Sinkronisasi

### Dukungan Perangkat Keras (Hardware Atomics)
CPU modern menyediakan instruksi atomik seperti **Test-and-Set (TAS)**, **Compare-and-Swap (CAS)**, dan **Load-Linked / Store-Conditional (LL/SC)** sebagai fondasi *spinlock* dan *lock-free data structures*.

### Primitif Tingkat OS & Pustaka

| Primitif | Mekanisme Kerja | Kasus Penggunaan Ideal |
| :--- | :--- | :--- |
| **Mutex (Lock)** | Kunci biner dengan kepemilikan (*ownership*): hanya thread pengunci yang boleh memanggil `unlock()` | Melindungi *critical section* dan struktur data bersama |
| **Semaphore** | Counter integer atomik dengan operasi `wait()`/`P` (decrement/block) dan `signal()`/`V` (increment/wake) | Pembatasan kuota resource (*counting semaphore*) & pensinyalan antar thread |
| **Condition Variable** | Antrean tunggu terkait *mutex* (`wait`, `signal`, `broadcast`) sampai predikat terpenuhi | Pola *Producer-Consumer* / *bounded buffer* tanpa *busy waiting* |
| **Read-Write Lock** | Mengizinkan banyak pembaca (*readers*) simultan, tetapi penulis (*writer*) eksklusif | Struktur data yang dominan dibaca (*read-heavy*) |

::: warning Selalu Gunakan `while` pada Condition Variable
Saat memanggil `pthread_cond_wait(&cond, &mutex)`, selalu periksa kondisi dengan loop `while (!ready)`—bukan `if`—untuk melindungi dari *spurious wakeup* dan perubahan status sebelum thread memperoleh ulang kunci.
:::

## 3. Masalah Klasik Sinkronisasi

1. **Bounded-Buffer (Producer-Consumer):** Produsen memasukkan item ke buffer berukuran terbatas, konsumen mengambilnya. Diselesaikan dengan *mutex* + dua *semaphore* (`empty`, `full`) atau *condition variable*.
2. **Readers-Writers:** Banyak *reader* boleh membaca bersamaan, tetapi *writer* butuh akses eksklusif tanpa memicu *starvation* pada salah satu pihak.
3. **Dining Philosophers:** Lima filsuf duduk melingkar dengan lima garpu di antara mereka; tiap filsuf butuh dua garpu (kiri dan kanan) untuk makan. Jika semua mengambil garpu kiri bersamaan, terjadi **deadlock**.

<figure>

![Ilustrasi masalah Dining Philosophers](/images/concepts/dining-philosophers.png)

<figcaption>Ilustrasi masalah klasik Dining Philosophers untuk mendemonstrasikan deadlock dan alokasi sumber daya. Sumber: Benjamin D. Esham, <a href="https://commons.wikimedia.org/wiki/File:An_illustration_of_the_dining_philosophers_problem.png" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

## 4. Deadlock & Empat Syarat Coffman

**Deadlock** terjadi ketika sekelompok proses/thread saling menunggu sumber daya yang sedang dipegang oleh anggota lain dalam kelompok tersebut sehingga tak satu pun dapat melanjutkan eksekusi.

```mermaid
graph LR
    T1((Thread 1)) -->|Holds| L1[Mutex A]
    L1 -.->|Requested by| T2((Thread 2))
    T2 -->|Holds| L2[Mutex B]
    L2 -.->|Requested by| T1
```

Deadlock hanya dapat terjadi jika **keempat syarat Coffman** terpenuhi bersamaan:

| Syarat | Makna | Strategi Pencegahan (Prevention) |
| :--- | :--- | :--- |
| **1. Mutual Exclusion** | Sumber daya hanya dapat dipakai satu proses | Gunakan mekanisme *lock-free* / *atomic* bila memungkinkan |
| **2. Hold and Wait** | Proses memegang 1 resource sambil menunggu resource lain | Akuisisi semua resource sekaligus secara atomik |
| **3. No Preemption** | Resource tidak dapat direbut paksa | Gunakan `pthread_mutex_trylock()` dan lepas kunci jika gagal |
| **4. Circular Wait** | Terdapat siklus ketergantungan melingkar | Tetapkan **total ordering** (urutan penguncian global, mis. selalu `lock(A)` lalu `lock(B)`) |

### Penanganan Deadlock
- **Prevention:** Mematahkan minimal satu dari 4 syarat Coffman sejak desain kode.
- **Avoidance:** Memeriksa status aman (*safe state*) sebelum mengalokasikan resource (mis. **Banker's Algorithm**).
- **Detection & Recovery:** Membiarkan sistem berjalan, mendeteksi siklus pada *Resource Allocation Graph (RAG)*, lalu melakukan *rollback* atau terminasi proses.
- **Ostrich Algorithm:** Mengabaikan deadlock yang sangat jarang terjadi (umum di OS desktop/server untuk trade-off performa).
