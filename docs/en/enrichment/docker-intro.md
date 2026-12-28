# Enrichment: Docker Basics, Containers & Images

> **Source Module:** Adapted from [lab-kcks/Modul-Sisop — Module 4 (Docker)](https://github.com/lab-kcks/Modul-Sisop/tree/main/Modul-4).

## Enrichment Objectives
1. Contrast **Hardware Virtualization (VMs)** with **OS-Level Containerization**.
2. Understand the Linux kernel primitives (**Namespaces**, **cgroups**, and **OverlayFS**) that power containers.
3. Learn the **Docker Architecture** (Client, Daemon, Images, Containers, Registry) and core CLI workflows.

---

## 1. Virtualization vs. Containerization

| Dimension | Virtual Machine (Virtualization) | Container (Containerization) |
| :--- | :--- | :--- |
| **Isolation Layer** | Hardware-level via a **Hypervisor** (KVM, VMware, VirtualBox) | OS-level via **Linux Namespaces** & **cgroups** |
| **Operating System** | Each VM boots a complete **Guest OS + Kernel** | All containers **share the Host Linux Kernel** |
| **Footprint & Overhead** | Gigabytes (GB); heavier RAM/CPU partitioning | Megabytes (MB); near-native process overhead |
| **Startup Latency** | Tens of seconds to minutes (full OS boot) | Milliseconds to a couple of seconds |
| **Portability** | Heavy disk images | Lightweight, reproducible artifacts from laptop to cloud |

### How Operating System Primitives Power Containers

A container is not a "tiny VM"—it is an **isolated Linux process** enforced directly by kernel mechanisms:
- **Namespaces (`pid`, `net`, `mnt`, `uts`, `ipc`, `user`):** Control what a process can *see* (e.g., its own `PID 1`, isolated mount table, and private network stack).
- **Control Groups (`cgroups v2`):** Control how much hardware *resources* (CPU quota, RAM limits, block I/O) a process group can *consume*.
- **OverlayFS (Union Filesystem):** Stacks read-only image layers with a thin Copy-on-Write container layer on top.

<figure>

![Docker interfaces with Linux kernel namespaces, cgroups, and netfilter](/images/enrichment/docker-linux-interfaces.svg)

<figcaption>Docker Engine interfacing directly with Linux kernel subsystems (Namespaces, cgroups, Netfilter, and Storage Drivers). Source: User:Maklaan, <a href="https://commons.wikimedia.org/wiki/File:Docker-linux-interfaces.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (Public Domain).</figcaption>
</figure>

---

## 2. Docker Architecture

<figure>

![Docker Container Engine logo](/images/enrichment/docker-logo.svg)

<figcaption>Docker Container Engine. Source: dotCloud, Inc., <a href="https://commons.wikimedia.org/wiki/File:Docker_(container_engine)_logo.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (Apache License 2.0).</figcaption>
</figure>

```mermaid
flowchart LR
    CLI[Docker Client CLI] -->|REST API / Unix Socket| D[Docker Daemon: dockerd]
    D --> RT[containerd + runc]
    RT --> C1[Container 1]
    RT --> C2[Container 2]
    D <-->|pull / push| REG[(Docker Registry / Docker Hub)]
```

1. **Docker Client (`docker`):** CLI issuing commands to the Docker Daemon over its REST API (`/var/run/docker.sock`).
2. **Docker Daemon (`dockerd`):** Background daemon managing images, containers, networks, and volumes.
3. **Docker Objects:**
   - **Dockerfile:** Declarative build recipe for creating an image.
   - **Docker Image:** Immutable, layered read-only blueprint (`username/repo:tag`).
   - **Docker Container:** Runnable instance of an image with an ephemeral writable layer.
4. **Docker Registry:** Repository for storing and distributing images (e.g., **Docker Hub**, **GitHub Container Registry / GHCR**, or private registries).

---

## 3. Essential Docker CLI Commands

```bash
# 1. Pull an official base image from Docker Hub
docker pull alpine:latest

# 2. Run an interactive container (-it) and auto-remove on exit (--rm)
docker run -it --rm --name test-alpine alpine:latest /bin/sh

# 3. Run nginx in detached mode (-d) with host:container port forwarding
docker run -d --name web-demo -p 8080:80 nginx:alpine

# 4. Inspect containers, stream logs, and attach a shell
docker ps -a
docker logs -f web-demo
docker exec -it web-demo /bin/sh

# 5. Stop and remove the container
docker stop web-demo && docker rm web-demo
```

::: tip Next Up
Continue to [Dockerfile, Compose & Data Mounts](/en/enrichment/docker-lab) to build custom images, orchestrate multi-container stacks, manage persistent storage, and integrate FUSE inside Docker.
:::
