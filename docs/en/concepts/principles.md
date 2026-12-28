# Operating System Principles

> **Curriculum Topic:** `OS/Operating System Principles`

## 1. Dual-Mode Operation & Protection Rings

To prevent user applications from corrupting the kernel, accessing another process's memory, or issuing arbitrary hardware commands, modern CPUs enforce hardware privilege levels (*mode bit*):

- **User Mode (Ring 3 on x86):** Regular applications execute here. Attempting privileged instructions (modifying page tables, disabling interrupts, or direct I/O port access) triggers a hardware exception and causes the OS to terminate the offending process.
- **Kernel / Supervisor Mode (Ring 0 on x86):** The OS kernel runs with unrestricted access to all CPU instructions, physical memory, and hardware controllers.

<figure>

![x86 Protection Rings hierarchy](/images/concepts/protection-rings.svg)

<figcaption>x86 privilege ring architecture isolating the kernel (Ring 0) from user applications (Ring 3). Source: Hertzsprung, <a href="https://commons.wikimedia.org/wiki/File:Priv_rings.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

## 2. System Calls & Limited Direct Execution (LDE)

User-space programs request kernel services via **System Calls** (e.g., `open()`, `read()`, `write()`, `fork()`, `execve()`, `mmap()`). This mechanism underpins **Limited Direct Execution (LDE)**:

1. The application invokes a C library wrapper (e.g., `glibc`).
2. The wrapper loads the system call number and arguments into CPU registers and issues a trap instruction (`syscall`, `sysenter`, or `svc`).
3. The hardware switches from **User Mode → Kernel Mode**, saves execution state onto the kernel stack, and jumps to the registered trap handler in the *Interrupt Descriptor Table (IDT)*.
4. The kernel validates parameters, executes the requested service, and invokes return-from-trap (`sysret` / `iret`) to resume **User Mode**.

```mermaid
sequenceDiagram
    participant App as User Process (Ring 3)
    participant CPU as CPU Hardware
    participant Kernel as OS Kernel (Ring 0)
    App->>CPU: syscall (e.g. read)
    CPU->>Kernel: Switch to Ring 0, save regs, jump to trap handler
    Kernel->>Kernel: Validate args & perform I/O
    Kernel->>CPU: sysret (restore regs, switch to Ring 3)
    CPU->>App: Return result in register
```

## 3. Interrupts, Traps, and Exceptions

| Event Type | Timing | Trigger | Examples |
| :--- | :--- | :--- | :--- |
| **Hardware Interrupt** | Asynchronous (external) | Hardware devices via PIC/APIC | Timer tick, keyboard press, NIC packet arrival, disk completion |
| **Trap (System Call)** | Synchronous (intentional) | Explicit trap instruction in code | `read()`, `fork()`, `exit()` |
| **Fault / Exception** | Synchronous (unintentional) | Error during instruction execution | Page fault, divide-by-zero, segmentation fault |

::: info Role of the Timer Interrupt
A periodic **timer interrupt** guarantees the kernel always regains CPU control—even if a user process enters an infinite loop—making **preemptive multitasking** possible.
:::

## 4. Process Abstraction & Process Control Block (PCB)

A **Process** is a running instance of a program together with its execution context:
- **Text segment:** Compiled machine instructions.
- **Data & BSS segments:** Initialized and uninitialized global/static variables.
- **Heap:** Dynamically allocated memory (`malloc`/`free`, grows upward).
- **Stack:** Function call frames, local variables, and return addresses (grows downward).

The OS tracks each process via its **Process Control Block (PCB)** (`struct task_struct` in Linux), storing:
- `PID`, `PPID`, current process state, and scheduling priority.
- Saved CPU registers (Program Counter, Stack Pointer, general-purpose registers).
- Memory management metadata (page table pointer), open file descriptor table, UID/GID credentials, and CPU accounting statistics.

## 5. Process Lifecycle

<figure>

![Process state transition diagram](/images/concepts/process-states.svg)

<figcaption>Process state transition lifecycle (New, Ready, Running, Waiting/Blocked, Terminated). Source: A3r0, <a href="https://commons.wikimedia.org/wiki/File:Process_states.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (Public Domain).</figcaption>
</figure>

- **New:** The process is being created and its PCB initialized.
- **Ready:** The process is runnable and waiting in the scheduler's ready queue.
- **Running:** Instructions are actively executing on a CPU core.
- **Waiting / Blocked:** Execution is paused awaiting an event (disk I/O, network data, or lock availability).
- **Terminated (Zombie → Reaped):** Execution has finished; the PCB remains until the parent collects the exit code via `wait()`/`waitpid()`.

## 6. Context Switching

A **Context Switch** occurs when the kernel saves the architectural state (registers, PC, SP) of process `P1` into its PCB and restores the saved state of process `P2`. Because no user work progresses during the switch, it represents pure overhead—amplified by CPU cache pollution and potential TLB invalidations.
