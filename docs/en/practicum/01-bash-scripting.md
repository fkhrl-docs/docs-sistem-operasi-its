# Lab 1: Bash Scripting, Cron & AWK

> **Source Module:** Adapted from [arsitektur-jaringan-komputer/Modul-Sisop — Module 1](https://github.com/arsitektur-jaringan-komputer/Modul-Sisop/tree/master/Modul1).

## Lab Objectives
1. Master Linux CLI navigation, user ownership, and POSIX file permissions (`chmod`, `chown`).
2. Write modular **Bash scripts** using variables, redirection, pipelines, conditionals, loops, and functions for process automation.
3. Automate recurring jobs with **Cron** and parse structured text/logs with **AWK**.

---

## 1. Essential Commands & File Permissions

Every Linux file and directory stores permission bits for **User (owner)**, **Group**, and **Others**, combining `r` (4 = read), `w` (2 = write), and `x` (1 = execute).

| Octal Mode | Symbolic | Meaning |
| :--- | :--- | :--- |
| `755` | `rwxr-xr-x` | Owner full access; group & others read + execute (standard for scripts/directories) |
| `644` | `rw-r--r--` | Owner read/write; group & others read-only (standard for config/text files) |
| `700` | `rwx------` | Owner-only full access (private files/keys) |

```bash
chmod 755 backup.sh          # Set rwxr-xr-x permissions
chmod +x backup.sh           # Add executable bit
chown user1:group1 data.log  # Change file owner and group
```

## 2. Redirection, Pipelines, and Wildcards

UNIX shells compose small single-purpose tools via **standard streams** (`stdin = 0`, `stdout = 1`, `stderr = 2`).

<figure>

![UNIX Pipeline connecting stdout to stdin across processes](/images/practicum/unix-pipeline.svg)

<figcaption>UNIX Pipeline concept: standard output (stdout) of one command feeds directly into standard input (stdin) of the next. Source: XcepticZP &amp; TuukkaH, <a href="https://commons.wikimedia.org/wiki/File:Pipeline.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (Public Domain).</figcaption>
</figure>

```bash
ls -l > dir.txt              # Overwrite dir.txt with stdout
ls -la >> dir.txt            # Append stdout to dir.txt
rm nonexistent 2> error.log  # Redirect stderr to error.log
ps aux | grep nginx | sort   # Chain process output through pipes
ls a[dp]a.txt                # Wildcard matching ada.txt or apa.txt
```

## 3. Bash Shell Scripting

Begin every script with a portable shebang: `#!/usr/bin/env bash`.

### Special Variables & Quoting

| Variable | Description |
| :--- | :--- |
| `$0` | Name of the executing script |
| `$1`, `$2`, ... | Positional arguments 1, 2, etc. |
| `$#` / `$@` | Argument count / all arguments preserved individually |
| `$?` | Exit status of the last command (`0` = success) |
| `$$` | Process ID (PID) of the current shell |

- **Single quotes (`'...'`):** Preserve every character literally (no `$var` expansion).
- **Double quotes (`"..."`):** Expand `$var` and command substitution `$(...)` while preserving whitespace.

### Process Automation Script Example

```bash
#!/usr/bin/env bash
set -euo pipefail

TARGET_PROC="${1:-sshd}"
LOG_FILE="/tmp/proc_monitor.log"

check_process() {
  local name="$1"
  local count
  count=$(pgrep -c "$name" || true)

  if [[ "$count" -gt 0 ]]; then
    printf "[%s] OK: %s running (%d instance(s))\n" "$(date '+%F %T')" "$name" "$count" | tee -a "$LOG_FILE"
  else
    printf "[%s] WARN: %s not found!\n" "$(date '+%F %T')" "$name" | tee -a "$LOG_FILE"
  fi
}

for svc in "$TARGET_PROC" "cron"; do
  check_process "$svc"
done
```

Run the script:
```bash
chmod +x monitor.sh
./monitor.sh bash
```

## 4. Scheduled Automation with Cron Jobs

**Cron** is a Linux background daemon that triggers commands or scripts on a time-based schedule stored in `crontab`.

```bash
crontab -e   # Edit current user's crontab
crontab -l   # List scheduled cron jobs
```

Standard 5-field cron schedule syntax:
```text
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of month (1 - 31)
│ │ │ ┌───────────── month (1 - 12)
│ │ │ │ ┌───────────── day of week (0 - 6, 0 = Sunday)
* * * * *  /path/to/command
```

Practical crontab entries:
```cron
# Run process monitor every 5 minutes
*/5 * * * * /home/student/scripts/monitor.sh nginx >> /home/student/cron.log 2>&1

# Archive logs every Sunday at midnight
0 0 * * 0 tar -czf /home/student/backup-$(date +\%F).tar.gz /var/log/myapp
```

::: warning Cron Environment Note
Cron runs with a minimal `$PATH` (`/usr/bin:/bin`). Always use **absolute paths** for scripts and log targets inside `crontab`.
:::

## 5. Text & Log Processing with AWK

**AWK** reads files line-by-line, splits each record into fields (`$1`, `$2`, ..., `$NF`, with `$0` as the entire line), and executes actions whenever a pattern matches.

Basic syntax:
```bash
awk -F',' 'BEGIN { startup_action } /pattern/ { action } END { summary_action }' data.csv
```

Examples:
```bash
# Count matching records and print fields 1 & 2
awk '
BEGIN { print "=== Data Summary ===" }
/sanjaya/ { print $1, "-", $2; count++ }
END { print "Matched rows:", count + 0 }
' kerajaan.txt

# Sum resident memory (RSS) across all processes from ps aux
ps aux | awk 'NR > 1 { sum += $6 } END { printf "Total RSS: %.2f MB\n", sum / 1024 }'
```

## Practice Exercises
1. Write a Bash script that parses a CSV access log with `awk`, aggregates request counts per HTTP status code (`200`, `404`, `500`), and writes a dated report into `~/reports/`.
2. Register the script in `crontab` to execute automatically every night at `23:55`.
