# Operating Systems Learning Documentation (Sistem Operasi ITS)

Bilingual (**Bahasa Indonesia** & **English**) static learning documentation website for **Operating Systems (Sistem Operasi)** built with **VitePress**, styled with **Catppuccin** (**Latte** for light mode & **Mocha** for dark mode), enhanced with **Mermaid** diagrams and open-licensed **Wikimedia Commons** visuals, and deployed to **GitHub Pages** via **`pnpm`**.

- **GitHub Pages URL:** `https://fkhrl-docs.github.io/docs-sistem-operasi-its/`
- **Bahasa Indonesia (Default Locale):** `/`
- **English Locale:** `/en/`

## Content Scope (ID & EN)

- **Core Concepts (7 Chapters + Learning Outcomes):** Overview of Operating Systems, OS Principles, Threads, Concurrency, Scheduling & Dispatch, Memory Management, File Systems & I/O.
- **Practicum Labs (5 Labs from `arsitektur-jaringan-komputer/Modul-Sisop`):** Bash/Cron/AWK, Processes & Daemons (`fork`/`exec`/`wait`), Signals & POSIX Threads (`pthread`/`mutex`), IPC (Pipes, Message Queues, Shared Memory), and FUSE / Minimal OS Booting.
- **Enrichment Track (2 Guides from `lab-kcks/Modul-Sisop`):** Docker Basics & Linux Container Primitives (`namespaces`, `cgroups`), Dockerfile, Docker Compose, Data Mounts (Volumes, Bind, `tmpfs`), and FUSE–Docker Integration.
- **References:** 3 classic Linux programming references + modern OS textbooks (OSTEP, Silberschatz, Tanenbaum, Kerrisk, Linux Kernel Docs).

## Local Development (`pnpm` Only)

```bash
pnpm install --frozen-lockfile
pnpm docs:dev
```

## Production Build & Preview

```bash
pnpm docs:build
pnpm docs:preview
```

For automated GitHub Pages setup and troubleshooting, see [`.github/DEPLOYMENT.md`](.github/DEPLOYMENT.md).
