# Overview of Operating Systems

> **Curriculum Topic:** `OS/Overview of Operating Systems`

## 1. Definition and Core Roles

An **Operating System (OS)** is the foundational system software layer that sits between computer hardware and user applications. Without an OS, every application would need to manage CPU time, physical RAM, disk controllers, and I/O interrupts directly.

Fundamentally, an OS fulfills two complementary roles:

1. **Extended Machine (Abstraction & Virtualization):** Presents clean, high-level abstractions—such as *processes*, *virtual address spaces*, *files*, and *sockets*—on top of complex hardware details.
2. **Resource Manager (Multiplexing & Arbitration):** Allocates time (CPU scheduling) and space (memory, storage) safely, fairly, and efficiently among competing programs and users.

<figure>

![Operating system placement between hardware and applications](/images/concepts/os-placement.svg)

<figcaption>Placement of the Operating System between hardware and user applications. Source: Golftheman, <a href="https://commons.wikimedia.org/wiki/File:Operating_system_placement.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

## 2. Core OS Subsystems

| Subsystem | Primary Responsibilities | Key Mechanisms |
| :--- | :--- | :--- |
| **Process Management** | Creation, scheduling, termination, synchronization, and IPC | `fork()`, `exec()`, PCB, context switch |
| **Memory Management** | Tracking RAM allocation, address isolation, and virtual memory | Paging, TLB, page fault handler, swap |
| **Storage & File Systems** | Organizing disk blocks into files/directories and maintaining consistency | VFS, inode, superblock, journaling |
| **I/O Subsystem** | Uniform access to block and character devices | Device drivers, DMA, buffering, interrupts |
| **Protection & Security** | Isolating kernel space from user space and enforcing access control | Dual-mode CPU, UID/GID, POSIX permissions |

## 3. Historical Evolution

1. **Serial Processing (1940s–1950s):** Programs ran directly on bare hardware one at a time via consoles and punch cards.
2. **Simple Batch Systems:** A resident monitor automated job sequencing to minimize manual setup idle time.
3. **Multiprogramming:** Multiple jobs resided in memory concurrently; when one blocked on I/O, the CPU switched to another to maximize utilization.
4. **Time-Sharing (Multitasking):** Rapid CPU switching (*time quantum*) created the illusion of simultaneous interactive execution for multiple users (the era that birthed UNIX).
5. **Modern Systems:** Symmetric Multiprocessing (SMP), hardware-assisted virtualization (hypervisors), OS-level containerization (Linux namespaces & cgroups), distributed systems, and real-time/mobile kernels.

## 4. Kernel Architectures

<figure>

![Comparison of monolithic, microkernel, and hybrid OS structures](/images/concepts/kernel-architecture.svg)

<figcaption>Comparison of Monolithic, Microkernel, and Hybrid kernel architectures. Source: Golftheman, <a href="https://commons.wikimedia.org/wiki/File:OS-structure2.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (Public Domain).</figcaption>
</figure>

| Architecture | Design Principle | Advantages | Trade-offs | Examples |
| :--- | :--- | :--- | :--- | :--- |
| **Monolithic Kernel** | All core services (scheduler, VFS, network stack, drivers) run in kernel space | Very high throughput via direct in-kernel calls | Faulty driver can crash the entire kernel | Linux, FreeBSD |
| **Microkernel** | Minimal kernel (IPC, basic scheduling, low-level memory); drivers & FS run in user space | Strong fault isolation, easier verification | Extra overhead from frequent IPC and context switches | MINIX 3, QNX, seL4 |
| **Hybrid Kernel** | Modular design that keeps performance-critical subsystems in kernel space | Balances performance and architectural modularity | Higher internal structural complexity | Windows NT, macOS (XNU) |
| **Exokernel** | Safely multiplexes raw hardware resources to user-space library OSes | Extreme application-specific optimization | Higher complexity for library OS developers | MIT Exokernel |

## 5. Application-to-Hardware Execution Path

```mermaid
flowchart LR
    U[User Application] -->|System Call / Trap| SC[System Call Interface]
    SC --> K[Kernel Subsystems: Process / Memory / VFS / Network]
    K --> D[Device Drivers]
    D --> H[Hardware: CPU, RAM, Disk, NIC]
    H -->|Hardware Interrupt| K
```

::: tip Key Takeaway
Following the OSTEP perspective, a modern OS is built on three pillars: **Virtualization** (CPU and memory), **Concurrency** (correct multi-threaded execution), and **Persistence** (reliable file systems).
:::
