# Pengayaan: Praktik Dockerfile, Docker Compose & Data Mount

> **Sumber Modul:** Diolah dari [lab-kcks/Modul-Sisop — Modul 4 (Docker Compose, Data Management, FUSE & Samba)](https://github.com/lab-kcks/Modul-Sisop/tree/main/Modul-4).

## Capaian Praktikum Pengayaan
1. Mampu menulis **Dockerfile** modular (termasuk *multi-stage build*) untuk aplikasi C maupun web.
2. Mampu mengorkestrasi layanan multi-container (frontend, backend, database) dengan **Docker Compose**.
3. Mampu memilih dan menerapkan **Volume**, **Bind Mount**, dan **tmpfs Mount**, serta mengintegrasikan **FUSE** ke dalam container Docker.

---

## 1. Membuat Image Kustom dengan `Dockerfile`

`Dockerfile` menyusun *image* secara berlapis (*layered*). Untuk program C sistem operasi, kita dapat memanfaatkan **multi-stage build** agar image akhir tetap super ramping:

```dockerfile
# Stage 1: Build binary menggunakan gcc
FROM gcc:13-bookworm AS builder
WORKDIR /src
COPY server.c .
RUN gcc -O2 -Wall -pthread server.c -o /app_server

# Stage 2: Runtime image minimal tanpa compiler
FROM debian:bookworm-slim
WORKDIR /app
COPY --from=builder /app_server /app/app_server
EXPOSE 8080
CMD ["/app/app_server"]
```

Build dan jalankan image:
```bash
docker build -t os-c-server:1.0 .
docker run -d --name c-srv -p 8080:8080 os-c-server:1.0
```

---

## 2. Orkestrasi Multi-Container dengan Docker Compose

**Docker Compose** mendefinisikan beberapa layanan, jaringan internal, dan penyimpanan persisten dalam satu berkas `compose.yml` (atau `docker-compose.yml`).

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

Perintah utama Docker Compose (Compose V2):
```bash
docker compose up -d --build   # Bangun & jalankan semua service di background
docker compose ps              # Cek status seluruh container
docker compose logs -f backend # Pantau log service tertentu
docker compose down -v         # Hentikan service (flag -v juga menghapus named volumes)
```

---

## 3. Docker Data Management: Volume, Bind Mount, dan tmpfs

Secara default, data yang ditulis ke dalam lapisan container akan **hilang** saat container dihapus. Docker menyediakan tiga tipe *mount*:

```mermaid
flowchart LR
    C[Docker Container] -->|Named Volume| V["Host /var/lib/docker/volumes/ (Persistent, Managed)"]
    C -->|Bind Mount| B["Host Arbitrary Path e.g. ./src (Shared Live)"]
    C -->|tmpfs Mount| T["Host RAM Memory (Volatile, Ultra-Fast)"]
```

| Tipe Mount | Lokasi Penyimpanan | Persistensi | Kasus Penggunaan Ideal |
| :--- | :--- | :--- | :--- |
| **Volume** | Dikelola Docker di `/var/lib/docker/volumes/` | Persisten | Data database (PostgreSQL, MySQL), artefak produksi, berbagi data antar container |
| **Bind Mount** | Path spesifik pada filesystem host (mis. `$(pwd)/app`) | Persisten | Pengembangan lokal (*hot-reload* kode sumber), menyuntikkan berkas konfigurasi host |
| **tmpfs Mount** | Memori **RAM** host (tidak ditulis ke disk) | **Sementara** | Secret/token sementara, cache berkecepatan tinggi, data sensitif non-persisten |

### Contoh CLI Bind Mount & tmpfs Mount

```bash
# Bind Mount: sinkronkan direktori ./target di host ke /app di container
docker run -d -it --name bind-demo \
  --mount type=bind,source="$(pwd)/target",target=/app \
  node:22-alpine

# Verifikasi konfigurasi mount container
docker inspect -f '{{json .Mounts}}' bind-demo

# tmpfs Mount: ruang RAM 100 MB di /app/cache
docker run -d -it --name tmpfs-demo \
  --mount type=tmpfs,destination=/app/cache,tmpfs-size=100m \
  node:22-alpine
```

---

## 4. Integrasi FUSE dengan Docker

Dari Modul 4 `lab-kcks`, sistem berkas kustom yang dibuat dengan **FUSE** di host dapat di-ekspos ke dalam container Docker agar aplikasi di dalam container dapat membaca/menulis *virtual filesystem* secara transparan (mis. enkripsi otomatis atau akses *cloud storage*).

```yaml
services:
  fuse-client:
    image: ubuntu:24.04
    command: tail -f /dev/null
    volumes:
      # Mount direktori hasil mount FUSE di host ke dalam container
      - /tmp/mnt_fuse:/mnt/custom_fs:rshared
```

Untuk menjalankan daemon FUSE **di dalam** container itu sendiri, container memerlukan perangkat `/dev/fuse` dan kapabilitas `SYS_ADMIN`:
```bash
docker run -it --rm --device /dev/fuse --cap-add SYS_ADMIN ubuntu:24.04 /bin/bash
```

::: info Bacaan Tambahan: Samba File Server
Modul 4 KCKS juga memperkenalkan **Samba (`smbd`)** untuk berbagi direktori Linux lintas sistem operasi (Windows, macOS, Ubuntu) melalui protokol jaringan **SMB/CIFS** (`/etc/samba/smb.conf` dan `smbpasswd -a <user>`). Konsep ini melengkapi materi *Network File Systems* pada [Sistem Berkas](/concepts/file-systems).
:::

## Latihan Mandiri
1. Buat `Dockerfile` untuk program C dari [Lab 2](/practicum/02-process-daemon) atau [Lab 3](/practicum/03-signal-thread), jalankan container-nya, dan verifikasi isolasi `PID` dengan `docker exec -it <container> ps aux`.
2. Susun `compose.yml` berisi layanan `nginx` dengan *bind mount* berkas HTML lokal serta layanan database dengan *named volume*, lalu buktikan bahwa data database tetap bertahan setelah `docker compose down && docker compose up -d`.
