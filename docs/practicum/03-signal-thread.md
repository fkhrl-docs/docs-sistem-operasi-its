# Lab 3: Signal Handling & Multithreading (Pthreads)

> **Sumber Modul:** Diolah dari [arsitektur-jaringan-komputer/Modul-Sisop — Modul 2](https://github.com/arsitektur-jaringan-komputer/Modul-Sisop/tree/master/Modul2).

## Capaian Praktikum
1. Memahami mekanisme **Signal** pada Linux dan menangani sinyal secara aman (*graceful shutdown*) di C menggunakan `sigaction()`.
2. Mampu membuat, mengirim argumen, dan menggabungkan (*join*) **POSIX Threads (`<pthread.h>`)**.
3. Mampu mencegah *race condition* antar thread menggunakan **Mutex (`pthread_mutex_t`)**.

---

## 1. Signal Handling di Linux

**Signal** adalah notifikasi perangkat lunak asinkron yang dikirim kernel (atau proses lain melalui `kill()`) untuk memberitahu suatu proses akan terjadinya peristiwa tertentu.

### Daftar Signal Umum

| Signal | Nomor | Pemicu / Efek Default | Bisa Ditangkap (*Catchable*)? |
| :--- | :---: | :--- | :---: |
| `SIGHUP` | 1 | Terminal terputus / muat ulang konfigurasi daemon | Ya |
| `SIGINT` | 2 | Interupsi keyboard (`Ctrl + C`) | Ya |
| `SIGKILL` | 9 | Penghentian paksa langsung oleh kernel | **Tidak** |
| `SIGTERM` | 15 | Permintaan penghentian sopan (default `kill <PID>`) | Ya |
| `SIGUSR1` / `SIGUSR2` | 10 / 12 | Sinyal kustom bebas untuk kebutuhan aplikasi | Ya |
| `SIGCHLD` | 17 | Dikirim ke parent saat *child process* berhenti | Ya |
| `SIGSTOP` / `SIGTSTP` | 19 / 20 | Menjeda proses (`SIGTSTP` = `Ctrl + Z`, bisa dilanjutkan `fg`/`bg`) | `SIGSTOP`: Tidak |

### Contoh C: Graceful Shutdown dengan `sigaction()`

```c
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static volatile sig_atomic_t keep_running = 1;

static void handle_signal(int sig) {
    (void)sig;
    keep_running = 0; // Aman (async-signal-safe)
}

int main(void) {
    struct sigaction sa = {0};
    sa.sa_handler = handle_signal;
    sigemptyset(&sa.sa_mask);

    sigaction(SIGINT, &sa, NULL);
    sigaction(SIGTERM, &sa, NULL);

    printf("Worker berjalan (PID=%d). Tekan Ctrl+C atau kirim SIGTERM...\n", getpid());
    while (keep_running) {
        sleep(1);
    }

    printf("\nSinyal diterima! Membersihkan resource sebelum keluar...\n");
    return 0;
}
```

::: warning Async-Signal-Safety
Di dalam fungsi *signal handler*, hindari memanggil fungsi yang tidak *async-signal-safe* seperti `printf()` atau `malloc()`. Cukup ubah variabel `volatile sig_atomic_t` lalu tangani pembersihan di loop utama.
:::

---

## 2. Multithreading dengan POSIX Threads (`pthread`)

Berbeda dari `fork()` yang menggandakan ruang alamat, seluruh thread dalam satu proses berbagi *heap*, variabel global, dan *file descriptor*, namun memiliki *stack* serta register masing-masing.

<figure>

![Struktur memori dan stack pada proses multithreaded](/images/concepts/multithreaded-process.svg)

<figcaption>Model memori proses multithreaded yang menjadi dasar pemrograman POSIX Threads (Pthreads). Sumber: Cburnett, <a href="https://commons.wikimedia.org/wiki/File:Multithreaded_process.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

### Pembuatan & Join Thread (`pthread_create` & `pthread_join`)

Kompilasi program Pthreads di Linux **wajib** menyertakan flag `-pthread`:
```bash
gcc -Wall -pthread prime_threads.c -o prime_threads
```

```c
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>

static void *check_prime(void *arg) {
    int n = *(int *)arg;
    free(arg);

    if (n < 2) {
        printf("%d bukan bilangan prima\n", n);
        return NULL;
    }
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            printf("%d bukan bilangan prima\n", n);
            return NULL;
        }
    }
    printf("%d adalah bilangan prima\n", n);
    return NULL;
}

int main(void) {
    const int N = 10;
    pthread_t tids[N];

    for (int i = 0; i < N; i++) {
        int *val = malloc(sizeof(int));
        *val = i + 1;
        if (pthread_create(&tids[i], NULL, check_prime, val) != 0) {
            perror("pthread_create");
            exit(EXIT_FAILURE);
        }
    }

    // Tunggu semua worker thread selesai sebelum main() keluar
    for (int i = 0; i < N; i++) {
        pthread_join(tids[i], NULL);
    }

    printf("Semua thread telah selesai.\n");
    return 0;
}
```

::: tip Mengapa `malloc()` per Thread?
Jangan mengirimkan alamat variabel loop `&i` ke `pthread_create()`, karena nilai `i` dapat berubah sebelum thread baru sempat membacanya (*data race*). Alokasikan argumen terpisah via `malloc()` atau indeks array statis!
:::

---

## 3. Sinkronisasi dengan Mutual Exclusion (`pthread_mutex_t`)

Ketika beberapa thread mengubah variabel global yang sama secara bersamaan, kita wajib membungkus *critical section* dengan **Mutex**:

```c
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>

static int shared_counter = 0;
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;

static void *worker(void *arg) {
    int id = *(int *)arg;

    pthread_mutex_lock(&lock);
    shared_counter += 1;
    printf("[Thread %d] Job %d dimulai\n", id, shared_counter);
    for (volatile long i = 0; i < 50000000L; i++) {
        /* simulasi beban kerja */
    }
    printf("[Thread %d] Job %d selesai\n", id, shared_counter);
    pthread_mutex_unlock(&lock);

    return NULL;
}

int main(void) {
    pthread_t tid[3];
    int ids[3] = {1, 2, 3};

    for (int i = 0; i < 3; i++) {
        pthread_create(&tid[i], NULL, worker, &ids[i]);
    }
    for (int i = 0; i < 3; i++) {
        pthread_join(tid[i], NULL);
    }

    pthread_mutex_destroy(&lock);
    printf("Nilai akhir counter = %d\n", shared_counter);
    return 0;
}
```

## Latihan Mandiri
1. Modifikasi program `worker` di atas dengan menghapus `pthread_mutex_lock`/`unlock` lalu lakukan `100.000` inkremen per thread pada 4 thread. Amati perbedaan nilai akhir `shared_counter` saat tanpa mutex vs dengan mutex!
2. Gabungkan handler `SIGUSR1` untuk memicu daemon/worker mencetak statistik progres thread tanpa menghentikan program.
