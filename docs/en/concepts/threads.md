# Threads

> **Curriculum Topic:** `OS/Threads`

## 1. What Is a Thread?

A **Thread** (*Lightweight Process / LWP*) is the smallest unit of CPU execution scheduled within a process. A process can run a single thread of control (*single-threaded*) or spawn multiple threads (*multithreaded*) that execute concurrently or in parallel across multiple CPU cores.

<figure>

![Single-threaded vs multithreaded process memory and register layout](/images/concepts/multithreaded-process.svg)

<figcaption>Single-threaded vs. multithreaded process structure: code, data, and open files are shared, while registers and stacks are private to each thread. Source: Cburnett, <a href="https://commons.wikimedia.org/wiki/File:Multithreaded_process.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

## 2. Shared vs. Private Resources

| Category | Shared Across Process | Private per Thread |
| :--- | :--- | :--- |
| **Memory** | Code segment, Data/BSS segment, Heap | **Stack** (local variables & call frames), Thread-Local Storage (TLS) |
| **CPU State** | — | **Program Counter (PC)**, **Stack Pointer (SP)**, general registers |
| **OS Context** | Open file descriptors, PID, current working directory, signal handlers | **Thread ID (TID)**, signal mask, `errno` |

## 3. Benefits of Multithreading

1. **Responsiveness:** Interactive apps and network servers remain responsive even if one thread blocks on slow I/O.
2. **Resource Sharing:** Threads share memory natively without needing heavyweight IPC copying.
3. **Economy:** Creating and context-switching threads is far cheaper than processes because the virtual address space (page table / TLB) does not need to change.
4. **Scalability:** Multiple threads execute simultaneously across multi-core processors.

## 4. User-Level Threads vs. Kernel-Level Threads

| Dimension | User-Level Threads (ULT) | Kernel-Level Threads (KLT) |
| :--- | :--- | :--- |
| **Management** | Managed entirely by a user-space runtime library | Scheduled and tracked directly by the OS kernel |
| **Switch Cost** | Ultra-fast (no kernel mode transition) | Higher (requires system call and kernel context switch) |
| **Multicore Parallelism** | None on its own (kernel sees one schedulable entity) | Full true parallelism across cores |
| **Blocking System Calls** | One blocking call can stall all threads in the process | Other threads continue executing while one blocks |

## 5. Multithreading Models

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

- **Many-to-One (N:1):** Maps multiple user threads to a single kernel thread; low overhead but cannot exploit multiple cores.
- **One-to-One (1:1):** Maps each user thread to a dedicated kernel thread; used by **Linux (NPTL)** and **Windows**.
- **Many-to-Many (M:N):** Multiplexes many lightweight user-space tasks (e.g., Go goroutines, Rust Tokio tasks) across a pool of kernel threads.

## 6. Linux Threads & POSIX Pthreads

In Linux, both processes and threads are represented uniformly as `struct task_struct` and created via the `clone()` system call with sharing flags (`CLONE_VM | CLONE_FS | CLONE_FILES | CLONE_SIGHAND | CLONE_THREAD`).

In C systems programming, **POSIX Threads (`<pthread.h>`)** expose four core primitives:
- `pthread_create()` — spawns a new thread.
- `pthread_join()` — waits for a target thread to terminate and retrieves its return value.
- `pthread_detach()` — marks a thread so its resources are reclaimed automatically upon exit.
- `pthread_exit()` — explicitly terminates the calling thread.

::: warning Thread Safety Caveat
Because threads share the heap and global variables, unsynchronized concurrent writes lead to **race conditions** and silent data corruption. See [Concurrency](/en/concepts/concurrency) and [Lab 3: Signals & Multithreading](/en/practicum/03-signal-thread) for synchronization primitives.
:::
