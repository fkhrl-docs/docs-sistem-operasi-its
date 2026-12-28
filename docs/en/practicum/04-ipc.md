# Lab 4: Inter-Process Communication (Pipes, Message Queues & Shared Memory)

> **Source Modules:** Adapted from [arsitektur-jaringan-komputer/Modul-Sisop — Module 2](https://github.com/arsitektur-jaringan-komputer/Modul-Sisop/tree/master/Modul2) and [lab-kcks/Modul-Sisop — Module 3](https://github.com/lab-kcks/Modul-Sisop/tree/main/Modul-3).

## Lab Objectives
1. Contrast the two foundational IPC models: **Message Passing** vs. **Shared Memory**.
2. Implement **Unnamed Pipes**, **Named Pipes (FIFOs)**, **System V Message Queues**, and **Shared Memory** in C.
3. Inspect and clean up persistent kernel IPC objects with `ipcs` and `ipcrm`.

---

## 1. Comparing Linux IPC Mechanisms

| Mechanism | Process Relationship | Data Model | Performance | Built-in Sync |
| :--- | :--- | :--- | :--- | :--- |
| **Unnamed Pipe (`pipe`)** | Related (Parent–Child) | Unidirectional byte stream | High | Yes (blocking I/O) |
| **Named Pipe (`mkfifo`)** | Unrelated (local host) | FIFO byte stream in filesystem | High | Yes (blocking open/read) |
| **Message Queue (`msgget`)** | Unrelated (local host) | Structured typed messages (`mtype`) | Medium–High | Yes (kernel managed) |
| **Shared Memory (`shmget`)** | Unrelated (local host) | Direct shared RAM mapping | **Fastest** (zero-copy) | **No** (use semaphores/mutex) |
| **Sockets (`socket`)** | Local (UNIX) or Network (TCP/UDP) | Full-duplex stream/datagram | Medium | Yes (kernel buffers) |

---

## 2. Unnamed Pipes (`pipe()`) & Named Pipes (`mkfifo()`)

`pipe(int fd[2])` allocates two descriptors: `fd[0]` for **reading** and `fd[1]` for **writing**.

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    int fd[2];
    if (pipe(fd) == -1) {
        perror("pipe");
        exit(EXIT_FAILURE);
    }

    pid_t pid = fork();
    if (pid == 0) {
        // Child: read from pipe
        close(fd[1]);
        char buf[128] = {0};
        read(fd[0], buf, sizeof(buf) - 1);
        printf("[Child] Received message: %s\n", buf);
        close(fd[0]);
    } else {
        // Parent: write to pipe
        close(fd[0]);
        const char *msg = "Hello from Parent via Pipe!";
        write(fd[1], msg, strlen(msg) + 1);
        close(fd[1]);
        wait(NULL);
    }
    return 0;
}
```

For unrelated processes on the same filesystem, create a named FIFO with `mkfifo("/tmp/myfifo", 0666)` and interact using standard `open()`, `read()`, and `write()` calls.

---

## 3. System V Message Queues

Message Queues buffer typed messages (`long mesg_type`) inside the kernel, allowing asynchronous communication even when sender and receiver do not run simultaneously.

```mermaid
flowchart LR
    S[Sender Process] -->|msgsnd| Q[(Kernel Message Queue)]
    Q -->|msgrcv mtype=1| R[Receiver Process]
```

### Sender (`msg_sender.c`)
```c
#include <stdio.h>
#include <string.h>
#include <sys/ipc.h>
#include <sys/msg.h>

struct mesg_buffer {
    long mesg_type;
    char mesg_text[100];
};

int main(void) {
    key_t key = ftok("/tmp", 65);
    int msgid = msgget(key, 0666 | IPC_CREAT);

    struct mesg_buffer msg;
    msg.mesg_type = 1;
    printf("Enter message: ");
    fgets(msg.mesg_text, sizeof(msg.mesg_text), stdin);

    msgsnd(msgid, &msg, sizeof(msg.mesg_text), 0);
    printf("Sent: %s", msg.mesg_text);
    return 0;
}
```

### Receiver (`msg_receiver.c`)
```c
#include <stdio.h>
#include <sys/ipc.h>
#include <sys/msg.h>

struct mesg_buffer {
    long mesg_type;
    char mesg_text[100];
};

int main(void) {
    key_t key = ftok("/tmp", 65);
    int msgid = msgget(key, 0666 | IPC_CREAT);

    struct mesg_buffer msg;
    msgrcv(msgid, &msg, sizeof(msg.mesg_text), 1, 0);
    printf("Received: %s", msg.mesg_text);

    // Destroy the message queue
    msgctl(msgid, IPC_RMID, NULL);
    return 0;
}
```

---

## 4. Shared Memory (`shmget` / `shmat`)

**Shared Memory** is the highest-throughput IPC mechanism because the kernel maps the exact same physical RAM frames into multiple processes' virtual address spaces with zero intermediate copying.

<figure>

![Shared memory mapping across two independent processes](/images/practicum/shared-memory-ipc.svg)

<figcaption>Shared Memory IPC: a single physical memory region mapped directly into two separate processes' virtual address spaces. Source: Khazadum &amp; Stannered, <a href="https://commons.wikimedia.org/wiki/File:Shared_memory.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 3.0).</figcaption>
</figure>

### Process 1 — Writer (`shm_writer.c`)
```c
#include <stdio.h>
#include <sys/ipc.h>
#include <sys/shm.h>
#include <unistd.h>

int main(void) {
    key_t key = 1234;
    int shmid = shmget(key, sizeof(int), IPC_CREAT | 0666);
    int *shared_val = (int *)shmat(shmid, NULL, 0);

    *shared_val = 10;
    printf("[Writer] Initial value: %d\n", *shared_val);

    sleep(5); // Allow Reader process to update value

    printf("[Writer] Value after Reader update: %d\n", *shared_val);
    shmdt(shared_val);
    shmctl(shmid, IPC_RMID, NULL);
    return 0;
}
```

### Process 2 — Reader/Modifier (`shm_reader.c`)
```c
#include <stdio.h>
#include <sys/ipc.h>
#include <sys/shm.h>

int main(void) {
    key_t key = 1234;
    int shmid = shmget(key, sizeof(int), 0666);
    int *shared_val = (int *)shmat(shmid, NULL, 0);

    printf("[Reader] Read value: %d\n", *shared_val);
    *shared_val = 30;
    printf("[Reader] Updated value to: %d\n", *shared_val);

    shmdt(shared_val);
    return 0;
}
```

## 5. Inspecting & Cleaning Kernel IPC Objects

System V IPC resources persist in the kernel until explicitly removed (`IPC_RMID`) or rebooted:

```bash
ipcs -a           # List active Shared Memory, Message Queues, and Semaphores
ipcrm -m <shmid>  # Remove an orphaned shared memory segment
ipcrm -q <msgid>  # Remove an orphaned message queue
```
