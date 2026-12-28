# Lab 3: Signal Handling & Multithreading (Pthreads)

> **Source Module:** Adapted from [arsitektur-jaringan-komputer/Modul-Sisop — Module 2](https://github.com/arsitektur-jaringan-komputer/Modul-Sisop/tree/master/Modul2).

## Lab Objectives
1. Understand Linux **Signals** and implement safe graceful shutdown handlers in C using `sigaction()`.
2. Spawn, pass arguments to, and synchronize **POSIX Threads (`<pthread.h>`)** with `pthread_create()` and `pthread_join()`.
3. Eliminate shared-memory race conditions using **Mutexes (`pthread_mutex_t`)**.

---

## 1. Linux Signal Handling

A **Signal** is an asynchronous software notification delivered by the kernel (or another process via `kill()`) to inform a process of an event.

### Common POSIX Signals

| Signal | Number | Trigger / Default Action | Catchable? |
| :--- | :---: | :--- | :---: |
| `SIGHUP` | 1 | Controlling terminal hangup / reload daemon configuration | Yes |
| `SIGINT` | 2 | Keyboard interrupt (`Ctrl + C`) | Yes |
| `SIGKILL` | 9 | Immediate forced termination by the kernel | **No** |
| `SIGTERM` | 15 | Graceful termination request (default for `kill <PID>`) | Yes |
| `SIGUSR1` / `SIGUSR2` | 10 / 12 | User-defined application signals | Yes |
| `SIGCHLD` | 17 | Sent to parent when a child process stops or exits | Yes |
| `SIGSTOP` / `SIGTSTP` | 19 / 20 | Suspend process (`SIGTSTP` = `Ctrl + Z`, resumable via `fg`/`bg`) | `SIGSTOP`: No |

### C Example: Graceful Shutdown with `sigaction()`

```c
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static volatile sig_atomic_t keep_running = 1;

static void handle_signal(int sig) {
    (void)sig;
    keep_running = 0; // Async-signal-safe flag update
}

int main(void) {
    struct sigaction sa = {0};
    sa.sa_handler = handle_signal;
    sigemptyset(&sa.sa_mask);

    sigaction(SIGINT, &sa, NULL);
    sigaction(SIGTERM, &sa, NULL);

    printf("Worker running (PID=%d). Press Ctrl+C or send SIGTERM...\n", getpid());
    while (keep_running) {
        sleep(1);
    }

    printf("\nSignal received! Cleaning up resources before exit...\n");
    return 0;
}
```

::: warning Async-Signal-Safety
Never call non-async-signal-safe functions like `printf()` or `malloc()` directly inside a signal handler. Set a `volatile sig_atomic_t` flag and perform cleanup in the main loop.
:::

---

## 2. Multithreading with POSIX Threads (`pthread`)

Unlike `fork()`, threads within one process share the same heap, global variables, and open file descriptors while maintaining independent stacks and CPU register contexts.

<figure>

![Memory and stack layout of a multithreaded process](/images/concepts/multithreaded-process.svg)

<figcaption>Multithreaded process address space underpinning POSIX Threads (Pthreads). Source: Cburnett, <a href="https://commons.wikimedia.org/wiki/File:Multithreaded_process.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

### Spawning & Joining Threads (`pthread_create` & `pthread_join`)

Always compile Pthreads programs with `-pthread`:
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
        printf("%d is not prime\n", n);
        return NULL;
    }
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            printf("%d is not prime\n", n);
            return NULL;
        }
    }
    printf("%d is prime\n", n);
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

    // Wait for every worker thread before exiting main()
    for (int i = 0; i < N; i++) {
        pthread_join(tids[i], NULL);
    }

    printf("All threads completed.\n");
    return 0;
}
```

::: tip Why Allocate Per-Thread Arguments?
Passing `&i` from a loop directly into `pthread_create()` introduces a data race because `i` may increment before the spawned thread reads it. Always pass heap-allocated memory or distinct array elements.
:::

---

## 3. Synchronization with Mutual Exclusion (`pthread_mutex_t`)

Wrap every critical section modifying shared state with a **Mutex**:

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
    printf("[Thread %d] Job %d started\n", id, shared_counter);
    for (volatile long i = 0; i < 50000000L; i++) {
        /* simulated work */
    }
    printf("[Thread %d] Job %d finished\n", id, shared_counter);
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
    printf("Final counter = %d\n", shared_counter);
    return 0;
}
```

## Practice Exercises
1. Remove the mutex lock/unlock calls and have 4 threads increment `shared_counter` `100,000` times each. Observe the lost updates, then restore the mutex and verify the exact result (`400,000`).
2. Add a `SIGUSR1` handler to print live worker progress without terminating the program.
