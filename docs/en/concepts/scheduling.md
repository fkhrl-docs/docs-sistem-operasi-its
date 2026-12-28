# Scheduling and Dispatch

> **Curriculum Topic:** `OS/Scheduling and Dispatch`

## 1. Scheduler vs. Dispatcher

When multiple runnable processes occupy the ready queue, the OS separates decision-making from execution mechanics:

- **Scheduler (Policy):** Selects which ready process should run next according to a scheduling algorithm.
- **Dispatcher (Mechanism):** Transfers CPU control to the chosen process by performing the context switch, switching to user mode, and jumping to the saved Program Counter. The elapsed time is called **dispatch latency**.

<figure>

![Process scheduling state transitions](/images/concepts/process-states.svg)

<figcaption>Process transitions managed by the OS scheduler across Ready, Running, and Waiting states. Source: A3r0, <a href="https://commons.wikimedia.org/wiki/File:Process_states.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (Public Domain).</figcaption>
</figure>

### Preemptive vs. Non-Preemptive Scheduling
- **Non-Preemptive:** A running process keeps the CPU until it terminates or voluntarily yields (e.g., blocks on I/O). Interactive responsiveness can suffer severely.
- **Preemptive:** The kernel can forcibly suspend a running process (via a timer interrupt or arrival of a higher-priority task) and return it to the ready queue.

## 2. Key Scheduling Metrics

| Metric | Definition | Optimization Goal |
| :--- | :--- | :--- |
| **CPU Utilization** | Fraction of time the CPU executes useful work | Maximize |
| **Throughput** | Number of processes completed per unit of time | Maximize |
| **Turnaround Time** | `T_turnaround = T_completion − T_arrival` | Minimize |
| **Waiting Time** | Total time spent waiting in the ready queue (`T_turnaround − T_burst`) | Minimize |
| **Response Time** | `T_response = T_first_run − T_arrival` (vital for interactive apps) | Minimize |

## 3. Classic CPU Scheduling Algorithms

| Algorithm | Preemption | Strengths | Weaknesses |
| :--- | :--- | :--- | :--- |
| **FCFS (First-Come, First-Served)** | Non-preemptive | Simple, starvation-free | **Convoy Effect** — short jobs stall behind a long CPU-bound job |
| **SJF (Shortest Job First)** | Non-preemptive | Optimal average turnaround time for simultaneous arrivals | Requires knowing burst lengths ahead of time; long jobs may starve |
| **SRTF (Shortest Remaining Time First)** | Preemptive SJF | Mathematically optimal turnaround time | Higher preemption overhead; starvation risk for long jobs |
| **Round Robin (RR)** | Preemptive (time quantum `q`) | Excellent response time and fairness | Too small `q` → high context-switch overhead; too large `q` → degenerates to FCFS |
| **Priority Scheduling** | Either | Supports critical and real-time workloads | Starvation (mitigated by **Aging**) & priority inversion (mitigated by **Priority Inheritance**) |
| **MLFQ (Multi-Level Feedback Queue)** | Preemptive adaptive | Infers interactive vs. CPU-bound behavior automatically | Requires tuning queue levels, quanta, and periodic priority boosts |

## 4. Worked Comparison & Gantt Visualization

Consider 3 processes arriving at `t = 0`: `P1` (burst = 6), `P2` (burst = 2), `P3` (burst = 4).

```mermaid
gantt
    title Scheduling Execution Comparison (Burst: P1=6, P2=2, P3=4)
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

- **FCFS:** Avg Turnaround = `(6 + 8 + 12) / 3 = 8.67`; Avg Response = `(0 + 6 + 8) / 3 = 4.67`.
- **SJF:** Avg Turnaround = `(2 + 6 + 12) / 3 = 6.67` (optimal turnaround).
- **Round Robin (`q = 2`):** Avg Response = `(0 + 2 + 4) / 3 = 2.00` (dramatically better interactive response).

## 5. Modern Linux Schedulers (CFS & EEVDF)

- **CFS (Completely Fair Scheduler, Linux 2.6.23–6.5):** Tracks each task's weighted *virtual runtime* (`vruntime`) inside a Red-Black Tree and always schedules the task with the smallest `vruntime`, weighted by `nice` values (`-20` to `+19`).
- **EEVDF (Earliest Eligible Virtual Deadline First, Linux 6.6+):** Replaces CFS by assigning each eligible task a virtual deadline derived from its requested time slice, delivering tighter latency guarantees alongside proportional fairness.

::: tip Multicore Scheduling
On SMP systems, schedulers balance two competing forces: **cache affinity** (keeping a thread on the same core to preserve warm L1/L2 caches) and **load balancing** (migrating runnable tasks away from overloaded cores).
:::
