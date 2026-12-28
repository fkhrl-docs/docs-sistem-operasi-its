# Concurrency

> **Curriculum Topic:** `OS/Concurrency`

## 1. Concurrency, Race Conditions, and the Critical Section

**Concurrency** is the structuring of a system so multiple execution flows make overlapping progress (interleaved on a single core or truly parallel across multiple cores). When multiple threads read and mutate shared state without coordination, subtle defects arise:

- **Race Condition:** The final outcome depends on non-deterministic thread interleaving (e.g., `counter++` decomposes into separate `LOAD → ADD → STORE` machine instructions).
- **Critical Section:** A code region accessing shared mutable state that must be executed by at most **one** thread at any instant.

Any valid solution to the *Critical Section Problem* must guarantee three properties:
1. **Mutual Exclusion:** Only one thread executes in the critical section at a time.
2. **Progress:** If no thread is in the critical section, deciding who enters next cannot be postponed indefinitely.
3. **Bounded Waiting:** A waiting thread has a finite upper bound on how many times other threads may enter before it (preventing *starvation*).

## 2. Synchronization Primitives

### Hardware Atomic Instructions
Modern CPUs provide atomic read-modify-write primitives—**Test-and-Set (TAS)**, **Compare-and-Swap (CAS)**, and **Load-Linked / Store-Conditional (LL/SC)**—which serve as the foundation for spinlocks, mutexes, and lock-free algorithms.

### OS & Library Primitives

| Primitive | Mechanism | Best Suited For |
| :--- | :--- | :--- |
| **Mutex (Lock)** | Binary lock with strict ownership (the locking thread must release it) | Protecting critical sections and shared in-memory data structures |
| **Semaphore** | Atomic integer counter supporting `wait()`/`P` (decrement/block) and `signal()`/`V` (increment/wake) | Counting resource pools and signaling across threads/processes |
| **Condition Variable** | Wait queue paired with a mutex (`wait`, `signal`, `broadcast`) until a predicate holds | Producer-Consumer / bounded buffers without busy-waiting |
| **Read-Write Lock** | Allows multiple concurrent readers but exclusive writer access | Read-heavy shared lookup structures |

::: warning Always Use a `while` Loop with Condition Variables
When calling `pthread_cond_wait(&cond, &mutex)`, always check the predicate inside `while (!ready)` rather than `if` to guard against *spurious wakeups* and state changes before the thread reacquires the mutex.
:::

## 3. Classic Synchronization Problems

1. **Bounded-Buffer (Producer-Consumer):** Producers enqueue items into a fixed-size buffer while consumers dequeue them. Solved cleanly with a mutex plus `empty`/`full` semaphores or condition variables.
2. **Readers-Writers:** Allows concurrent readers while guaranteeing exclusive writer access without starving either group.
3. **Dining Philosophers:** Five philosophers sit around a table with five forks between them; each needs both adjacent forks to eat. If all pick up their left fork simultaneously, a **deadlock** occurs.

<figure>

![Illustration of the Dining Philosophers concurrency problem](/images/concepts/dining-philosophers.png)

<figcaption>Classic Dining Philosophers problem illustrating resource contention and deadlock. Source: Benjamin D. Esham, <a href="https://commons.wikimedia.org/wiki/File:An_illustration_of_the_dining_philosophers_problem.png" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

## 4. Deadlock & Coffman's Four Conditions

A **Deadlock** occurs when a set of processes or threads are blocked forever because each holds a resource while waiting for another resource held by a member of the same set.

```mermaid
graph LR
    T1((Thread 1)) -->|Holds| L1[Mutex A]
    L1 -.->|Requested by| T2((Thread 2))
    T2 -->|Holds| L2[Mutex B]
    L2 -.->|Requested by| T1
```

Deadlock requires all **four Coffman conditions** to hold simultaneously:

| Condition | Meaning | Prevention Technique |
| :--- | :--- | :--- |
| **1. Mutual Exclusion** | Resource cannot be shared simultaneously | Use lock-free / atomic operations where feasible |
| **2. Hold and Wait** | Thread holds one resource while waiting for others | Acquire all required locks atomically up front |
| **3. No Preemption** | Held resources cannot be forcibly reclaimed | Use `pthread_mutex_trylock()` and back off on failure |
| **4. Circular Wait** | Closed chain of threads waiting on each other | Enforce a **total lock ordering** (e.g., always acquire `A` before `B`) |

### Deadlock Handling Strategies
- **Prevention:** Design protocols that structurally break at least one Coffman condition.
- **Avoidance:** Dynamically ensure the system remains in a *safe state* before granting requests (e.g., **Banker's Algorithm**).
- **Detection & Recovery:** Detect cycles in the *Resource Allocation Graph (RAG)* and recover via rollback or selective process termination.
- **Ostrich Approach:** Ignore extremely rare deadlocks to avoid runtime overhead (common in general-purpose OSes).
