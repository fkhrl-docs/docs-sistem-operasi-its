# Memory Management

> **Curriculum Topic:** `OS/Memory Management`

## 1. Virtual Memory & Address Spaces

**Memory Management** maps each process's logical **virtual address space** onto physical RAM and secondary swap storage safely and transparently.

Three core goals guide virtual memory design:
1. **Transparency:** Each program sees a large, private, contiguous address space.
2. **Efficiency:** Address translation runs at near-native speed with hardware assistance (**MMU** & **TLB**).
3. **Protection (Isolation):** Processes cannot read or corrupt kernel memory or another process's address space.

<figure>

![Virtual memory mapping to physical RAM frames and secondary storage](/images/concepts/virtual-memory.svg)

<figcaption>Mapping virtual address spaces to physical memory frames and backing disk storage. Source: Ehamberg, <a href="https://commons.wikimedia.org/wiki/File:Virtual_memory.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

## 2. Contiguous Allocation, Fragmentation, and Segmentation

- **Contiguous Allocation (Base & Bounds):** Places an entire process in one contiguous physical region using *First-Fit*, *Best-Fit*, or *Worst-Fit* policies.
  - **External Fragmentation:** Sufficient total free RAM exists, but it is scattered into unusable non-contiguous holes.
  - **Internal Fragmentation:** Allocated fixed-size blocks contain unused padding bytes inside them.
- **Segmentation:** Splits an address space into logical segments (`code`, `heap`, `stack`), each with its own base and bounds. Eliminates the sparse gap between heap and stack, but variable-sized segments still suffer from external fragmentation.

## 3. Paging, Multi-Level Page Tables, and the TLB

**Paging** divides virtual memory into fixed-size **Pages** (commonly 4 KiB) and physical RAM into identical-sized **Frames**. Because every slot is uniform, **external fragmentation is completely eliminated**.

### Address Translation Pipeline
A virtual address splits into:
- **VPN (Virtual Page Number):** Indexes into the Page Table to find the **PFN (Page Frame Number)** plus permission/status bits (`Present`, `Read/Write`, `User/Supervisor`, `Dirty`, `Accessed`).
- **Offset:** Byte offset within the page, appended directly to the PFN.

```mermaid
flowchart LR
    VA[Virtual Address: VPN + Offset] --> TLB{TLB Lookup}
    TLB -->|TLB Hit - Fast| PA[Physical Address: PFN + Offset]
    TLB -->|TLB Miss| PT[Walk Multi-Level Page Table in RAM]
    PT -->|Valid PTE| UPDATE[Update TLB] --> PA
    PT -->|Invalid / Not Present| PF[Page Fault Trap to OS Kernel]
```

- **TLB (Translation Lookaside Buffer):** A high-speed hardware cache inside the MMU storing recent `VPN → PFN` mappings so most translations avoid extra RAM lookups.
- **Multi-Level Page Tables (x86-64 4-level / 5-level):** Organize page tables as a sparse tree so unallocated regions of the 64-bit address space consume zero page-table memory.

## 4. Demand Paging & Page Fault Handling

With **Demand Paging**, pages are loaded lazily from disk only when first touched. Accessing a page with `Present = 0` triggers a **Page Fault**:
1. Hardware traps into the OS kernel's page-fault handler.
2. The kernel validates the address (an illegal access raises `SIGSEGV` / Segmentation Fault).
3. The kernel allocates a free frame (or evicts a victim page if RAM is full), reads the page from disk/swap, marks the PTE valid, and restarts the faulting instruction.

## 5. Page Replacement Algorithms

When physical RAM is full during a page fault, the OS selects a victim page to evict:

| Algorithm | Eviction Policy | Strengths | Limitations |
| :--- | :--- | :--- | :--- |
| **OPT (Belady's Optimal)** | Evict the page not needed for the longest time in the future | Theoretical minimum page faults (ideal benchmark) | Impossible to implement online without future knowledge |
| **FIFO (First-In, First-Out)** | Evict the oldest page loaded into RAM | Minimal implementation complexity | Ignores access frequency; vulnerable to **Belady's Anomaly** |
| **LRU (Least Recently Used)** | Evict the page untouched for the longest time | Exploits temporal locality; immune to Belady's Anomaly | Exact hardware tracking on every memory access is costly |
| **Clock (Second-Chance)** | Circular sweep using a `Referenced (R)` bit; clears `R=1` and evicts first `R=0` | Fast, practical LRU approximation used in production OSes | Slightly less accurate than strict LRU |

::: warning Thrashing & the Working Set
**Thrashing** occurs when the combined active pages (*working set*) of running processes exceed available physical RAM, causing the system to spend nearly all its time swapping pages to and from disk. Mitigation relies on working-set admission control, reducing multiprogramming degree, or triggering the Linux **OOM (Out-of-Memory) Killer**.
:::
