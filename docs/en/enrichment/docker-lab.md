# Enrichment: Dockerfile, Docker Compose & Data Mounts Lab

> **Source Module:** Adapted from [lab-kcks/Modul-Sisop — Module 4 (Docker Compose, Data Management, FUSE & Samba)](https://github.com/lab-kcks/Modul-Sisop/tree/main/Modul-4).

## Lab Objectives
1. Write clean, modular **Dockerfiles** (including multi-stage builds) for C systems binaries and web services.
2. Orchestrate multi-container stacks (frontend, backend, database) declaratively with **Docker Compose**.
3. Apply **Volumes**, **Bind Mounts**, and **tmpfs Mounts**, and integrate **FUSE** filesystems with Docker containers.

---

## 1. Building Custom Images with `Dockerfile`

A `Dockerfile` defines immutable image layers. For compiled C programs from our OS practicum, a **multi-stage build** keeps the runtime image minimal and free of build toolchains:

```dockerfile
# Stage 1: Compile C binary with gcc
FROM gcc:13-bookworm AS builder
WORKDIR /src
COPY server.c .
RUN gcc -O2 -Wall -pthread server.c -o /app_server

# Stage 2: Minimal runtime image without compiler
FROM debian:bookworm-slim
WORKDIR /app
COPY --from=builder /app_server /app/app_server
EXPOSE 8080
CMD ["/app/app_server"]
```

Build and launch:
```bash
docker build -t os-c-server:1.0 .
docker run -d --name c-srv -p 8080:8080 os-c-server:1.0
```

---

## 2. Multi-Container Orchestration with Docker Compose

**Docker Compose** declares services, internal DNS networking, environment variables, and persistent volumes inside a single `compose.yml` file.

```yaml
services:
  database:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: myuser
      POSTGRES_PASSWORD: mypassword
      POSTGRES_DB: mydb
    volumes:
      - pg_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      DB_HOST: database
    depends_on:
      - database

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      VITE_BACKEND_URL: http://backend:8080
    depends_on:
      - backend

volumes:
  pg_data:
```

Core Compose V2 commands:
```bash
docker compose up -d --build   # Build and launch all services in detached mode
docker compose ps              # Inspect running services
docker compose logs -f backend # Stream logs for a specific service
docker compose down -v         # Stop services (-v also deletes named volumes)
```

---

## 3. Docker Data Management: Volumes, Bind Mounts, and tmpfs

By default, writes inside a container's writable layer are **ephemeral** and disappear when the container is removed. Docker offers three mount mechanisms:

```mermaid
flowchart LR
    C[Docker Container] -->|Named Volume| V["Host /var/lib/docker/volumes/ (Persistent, Managed)"]
    C -->|Bind Mount| B["Host Arbitrary Path e.g. ./src (Shared Live)"]
    C -->|tmpfs Mount| T["Host RAM Memory (Volatile, Ultra-Fast)"]
```

| Mount Type | Storage Location | Persistence | Ideal Use Case |
| :--- | :--- | :--- | :--- |
| **Volume** | Managed by Docker under `/var/lib/docker/volumes/` | Persistent | Database storage (PostgreSQL, MySQL), production state, inter-container sharing |
| **Bind Mount** | Any explicit path on the host filesystem (e.g., `$(pwd)/app`) | Persistent | Local development live reload, injecting host config files |
| **tmpfs Mount** | Host **RAM** memory only (never written to disk) | **Volatile** | Ephemeral secrets/tokens, high-speed scratch caches |

### Bind Mount & tmpfs CLI Examples

```bash
# Bind Mount: expose host ./target at /app inside the container
docker run -d -it --name bind-demo \
  --mount type=bind,source="$(pwd)/target",target=/app \
  node:22-alpine

# Verify active mounts via docker inspect
docker inspect -f '{{json .Mounts}}' bind-demo

# tmpfs Mount: 100 MB in-memory mount at /app/cache
docker run -d -it --name tmpfs-demo \
  --mount type=tmpfs,destination=/app/cache,tmpfs-size=100m \
  node:22-alpine
```

---

## 4. Integrating FUSE with Docker

Following the KCKS Module 4 enrichment track, custom **FUSE** filesystems mounted on the host can be passed into containers so containerized apps transparently benefit from virtualized layers (e.g., transparent encryption or cloud-backed storage):

```yaml
services:
  fuse-client:
    image: ubuntu:24.04
    command: tail -f /dev/null
    volumes:
      # Bind-mount the host FUSE mountpoint into the container
      - /tmp/mnt_fuse:/mnt/custom_fs:rshared
```

To execute a FUSE daemon **inside** a container itself, expose `/dev/fuse` and grant `SYS_ADMIN`:
```bash
docker run -it --rm --device /dev/fuse --cap-add SYS_ADMIN ubuntu:24.04 /bin/bash
```

::: info Additional Topic: Samba File Server
KCKS Module 4 also introduces **Samba (`smbd`)** to share Linux directories across Windows, macOS, and Linux clients over the **SMB/CIFS** network protocol (`/etc/samba/smb.conf` and `smbpasswd -a <user>`), complementing the network file system concepts covered in [File Systems](/en/concepts/file-systems).
:::

## Practice Exercises
1. Package a C program from [Lab 2](/en/practicum/02-process-daemon) or [Lab 3](/en/practicum/03-signal-thread) inside a multi-stage `Dockerfile`, run it, and verify PID namespace isolation via `docker exec -it <container> ps aux`.
2. Author a `compose.yml` pairing `nginx` (bind-mounted HTML) with `postgres` (named volume) and verify database persistence across `docker compose down && docker compose up -d`.
