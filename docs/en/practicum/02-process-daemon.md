# Lab 2: Processes, `fork`/`exec`, and Linux Daemons

> **Source Module:** Adapted from [arsitektur-jaringan-komputer/Modul-Sisop — Module 2](https://github.com/arsitektur-jaringan-komputer/Modul-Sisop/tree/master/Modul2) and *Linux Daemon Writing HOWTO* (Devin Watson, 2004).

## Lab Objectives
1. Inspect process identifiers (`PID`, `PPID`, `UID`) and live system processes using Linux CLI tools (`ps`, `pstree`, `jobs`).
2. Spawn and coordinate child processes in C using `fork()`, the `exec*()` family, and `wait()`/`waitpid()`.
3. Distinguish between *Zombie*, *Orphan*, and *Daemon* processes and build a resilient background **Linux Daemon**.

---

## 1. Inspecting Processes in Linux

All user-space processes are created, scheduled, and accounted for by the Linux kernel's process management subsystem.

<figure>

![Linux kernel architecture map highlighting process management and syscalls](/images/practicum/linux-architecture.svg)

<figcaption>Linux kernel architecture map illustrating system calls, process management, memory, and VFS subsystems. Source: Constantine Shulyupin, <a href="https://commons.wikimedia.org/wiki/File:Linux_kernel_map.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 4.0).</figcaption>
</figure>

Essential CLI inspection commands:
```bash
ps aux              # Full list of processes with CPU/MEM/TTY/CMD
pstree -p           # Parent-child process tree with PIDs
pgrep -af daemon    # Search active processes by command string
```

In C (`<unistd.h>`):
- `getpid()` — returns the current process's **PID**.
- `getppid()` — returns the **Parent PID (PPID)**.
- `getuid()` — returns the invoking user's **UID**.

---

## 2. Process Creation: `fork()`, `exec()`, and `wait()`

```mermaid
flowchart TD
    P["Parent Process (PID=100)"] -->|fork()| P2["Parent: pid = 101 > 0"]
    P -->|fork()| C["Child (PID=101): pid = 0"]
    C -->|execv('/bin/mkdir', argv)| M["Child replaced by /bin/mkdir"]
    M -->|exit(0)| W
    P2 -->|waitpid(101, &status, 0)| W["Parent continues after Child finishes"]
```

- **`fork()`** duplicates the calling process (using Copy-on-Write memory pages in Linux). Returns `< 0` on failure, `0` inside the child, and the child's PID (`> 0`) inside the parent.
- **`execv()` / `execvp()`** replaces the current process image with a new executable. Code after `exec*()` runs only if the call fails.
- **`wait()` / `waitpid()`** suspends the parent until a child terminates, enforcing ordering and reaping child exit status.

### C Program Example: `fork` + `execv` + `waitpid`

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    pid_t child_id = fork();
    int status;

    if (child_id < 0) {
        perror("fork failed");
        exit(EXIT_FAILURE);
    }

    if (child_id == 0) {
        // Child process: create target directory
        char *argv[] = {"mkdir", "-p", "workspace_lab2", NULL};
        execv("/bin/mkdir", argv);
        perror("execv mkdir failed");
        _exit(EXIT_FAILURE);
    } else {
        // Parent process: wait for directory creation before creating file
        waitpid(child_id, &status, 0);
        if (WIFEXITED(status) && WEXITSTATUS(status) == 0) {
            char *argv[] = {"touch", "workspace_lab2/report.txt", NULL};
            execv("/usr/bin/touch", argv);
            perror("execv touch failed");
            exit(EXIT_FAILURE);
        }
    }
    return 0;
}
```

Compile and test:
```bash
gcc -Wall -Wextra fork_exec_demo.c -o fork_exec_demo
./fork_exec_demo && ls -la workspace_lab2
```

---

## 3. Special Process Types: Zombie, Orphan, and Daemon

| Process Type | Cause & Behavior | Impact / Handling |
| :--- | :--- | :--- |
| **Zombie (`Z`)** | Child exited, but parent has not yet called `wait()` to read its exit code | Retains a PCB slot in the kernel process table; reap via `waitpid()` or a `SIGCHLD` handler |
| **Orphan** | Parent terminates before its child finishes | Automatically reparented to `init`/`systemd` (PID 1), which reaps it upon exit |
| **Daemon** | Long-lived background process detached from any controlling terminal | Runs persistent system services (e.g., `sshd`, `cron`, background loggers) |

---

## 4. Writing a Linux Daemon (6 Standard Steps)

Following the *Linux Daemon Writing HOWTO*, a POSIX daemon performs six steps:

1. **`fork()` & exit parent:** Detaches from the interactive shell and guarantees the child is not a process group leader.
2. **`umask(0)`:** Resets the file creation mask so the daemon controls exact permissions on files it creates.
3. **`setsid()`:** Creates a new session (SID), severing any controlling terminal (`TTY`).
4. **`chdir("/")`:** Switches working directory to root so mounted filesystems are never blocked from unmounting.
5. **Close standard file descriptors:** Close `STDIN_FILENO`, `STDOUT_FILENO`, and `STDERR_FILENO` (or redirect to `/dev/null`).
6. **Periodic main loop:** Execute service work inside `while (1)` paired with `sleep()` to avoid pegging the CPU at 100%.

### Complete Linux Daemon Template in C

```c
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/stat.h>
#include <sys/types.h>
#include <time.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();
    if (pid < 0) exit(EXIT_FAILURE);
    if (pid > 0) exit(EXIT_SUCCESS); // 1. Terminate parent

    umask(0);                        // 2. Reset file mode mask

    pid_t sid = setsid();            // 3. Create new session (detach TTY)
    if (sid < 0) exit(EXIT_FAILURE);

    if (chdir("/") < 0)              // 4. Move working directory to root
        exit(EXIT_FAILURE);

    // 5. Close standard file descriptors
    close(STDIN_FILENO);
    close(STDOUT_FILENO);
    close(STDERR_FILENO);

    // 6. Main daemon loop: write heartbeat every 10 seconds
    while (1) {
        FILE *fp = fopen("/tmp/heartbeat_daemon.log", "a");
        if (fp != NULL) {
            time_t now = time(NULL);
            fprintf(fp, "[PID %d] Daemon alive at %s", getpid(), ctime(&now));
            fclose(fp);
        }
        sleep(10);
    }

    return 0;
}
```

Compile, observe, and stop:
```bash
gcc -Wall daemon_demo.c -o daemon_demo
./daemon_demo
ps aux | grep daemon_demo
tail -f /tmp/heartbeat_daemon.log
# Clean up after testing:
pkill daemon_demo
```

::: warning Clean Up Test Daemons
Because a daemon is detached from your terminal, closing the terminal window will **not** kill it. Always verify with `ps aux | grep daemon_demo` and terminate with `kill <PID>` or `pkill daemon_demo`.
:::
