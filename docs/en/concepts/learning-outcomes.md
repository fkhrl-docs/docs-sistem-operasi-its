# Learning Outcomes

This page summarizes the core **Course Learning Outcomes (CLOs)** for Operating Systems and maps each outcome to its corresponding theory chapters, Linux practicum labs, and Docker enrichment modules.

## Course Learning Outcomes

1. **LO 1 — OS Fundamentals, Process Lifecycle, & IPC:**
   Students are able to understand and apply foundational operating system concepts, the process lifecycle, and Inter-Process Communication (IPC).
2. **LO 2 — Multiprocess & Multithread Synchronization:**
   Students are able to understand and implement synchronization mechanisms for multiprocess and multithreaded programs.
3. **LO 3 — Memory Management & Process Scheduling:**
   Students are able to understand and apply memory management concepts, page replacement algorithms, paging and segmentation mechanisms, as well as CPU process scheduling algorithms.
4. **LO 4 — I/O Hardware/Software Integration & File Systems:**
   Students are able to understand the relationship between I/O hardware and I/O software layers and implement file systems.

## Curriculum & Practicum Alignment Matrix

| Outcome | Concept Material (Theory) | Practicum & Enrichment | Measurable Competencies |
| :--- | :--- | :--- | :--- |
| **LO 1** | [Overview of Operating Systems](/en/concepts/overview), [OS Principles](/en/concepts/principles) | [Lab 1: Bash & Cron](/en/practicum/01-bash-scripting), [Lab 2: Processes & Daemons](/en/practicum/02-process-daemon), [Lab 4: IPC](/en/practicum/04-ipc) | Shell automation, `fork()`/`exec()` process creation, Linux daemons, IPC via pipes, message queues, and shared memory |
| **LO 2** | [Threads](/en/concepts/threads), [Concurrency](/en/concepts/concurrency) | [Lab 3: Signals & Multithreading](/en/practicum/03-signal-thread), [Lab 4: IPC](/en/practicum/04-ipc) | POSIX thread (`pthread`) programming, eliminating race conditions and deadlocks with mutexes and semaphores |
| **LO 3** | [Scheduling and Dispatch](/en/concepts/scheduling), [Memory Management](/en/concepts/memory-management) | [Enrichment: Docker Basics](/en/enrichment/docker-intro) | Analyzing FCFS/SJF/RR/MLFQ schedules, paging & TLB translation, evaluating page replacement (FIFO/LRU/OPT/Clock), Linux cgroups isolation |
| **LO 4** | [File Systems & I/O](/en/concepts/file-systems) | [Lab 5: FUSE & Minimal OS](/en/practicum/05-fuse-os), [Enrichment: Docker Lab](/en/enrichment/docker-lab) | VFS, inodes, DMA, implementing user-space file systems with FUSE, Docker volumes and bind mounts |

::: tip Self-Assessment Tip
Pair every theory chapter with compiling and running the companion C and Bash examples in the [Practicum Labs](/en/practicum/01-bash-scripting), and consult the [References](/en/references) for authoritative textbook deep dives.
:::
