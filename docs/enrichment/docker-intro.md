# Pengayaan: Pengenalan Docker, Container & Image

> **Sumber Modul:** Diolah dari [lab-kcks/Modul-Sisop — Modul 4 (Docker)](https://github.com/lab-kcks/Modul-Sisop/tree/main/Modul-4).

## Capaian Pengayaan
1. Memahami perbedaan arsitektural antara **Virtualisasi (VM)** dan **Containerization**.
2. Memahami bagaimana fitur inti kernel Linux (**Namespaces**, **cgroups**, dan **UnionFS / OverlayFS**) memungkinkan terbentuknya container.
3. Mengenal arsitektur **Docker** (Client, Daemon, Image, Container, Registry) serta perintah CLI dasar.

---

## 1. Virtualization vs Containerization

| Aspek | Virtual Machine (Virtualization) | Container (Containerization) |
| :--- | :--- | :--- |
| **Lapisan Isolasi** | Hardware-level melalui **Hypervisor** (KVM, VMware, VirtualBox) | OS-level menggunakan **Linux Namespaces** & **cgroups** |
| **Sistem Operasi** | Setiap VM membawa **Guest OS + Kernel penuh** | Seluruh container **berbagi Kernel OS Host** |
| **Ukuran & Overhead** | Gigabyte (GB); RAM & CPU terpartisi lebih berat | Megabyte (MB); overhead mendekati proses Linux native |
| **Waktu Startup** | Puluhan detik hingga menit (booting full OS) | Milidetik hingga beberapa detik |
| **Portabilitas** | Berat dipindahkan antar lingkungan | Sangat ringan & konsisten dari laptop hingga produksi |

### Mengapa Container Terkait Erat dengan Sistem Operasi?

Container bukanlah "mesin virtual mini", melainkan **proses Linux biasa** yang diisolasi secara ketat oleh fitur kernel Linux:
- **Namespaces (`pid`, `net`, `mnt`, `uts`, `ipc`, `user`):** Mengisolasi apa yang dapat *dilihat* oleh proses (mis. container melihat dirinya sendiri sebagai `PID 1` dan memiliki antarmuka jaringan sendiri).
- **Control Groups (`cgroups v2`):** Membatasi seberapa banyak *resource* (CPU, RAM, I/O disk) yang boleh *dipakai* oleh proses.
- **OverlayFS (Union Filesystem):** Menggabungkan *read-only image layers* dengan satu lapisan *copy-on-write* tipis di atasnya.

<figure>

![Antarmuka Docker dengan fitur kernel Linux seperti namespaces, cgroups, dan netfilter](/images/enrichment/docker-linux-interfaces.svg)

<figcaption>Integrasi Docker Engine dengan antarmuka kernel Linux (Namespaces, cgroups, Netfilter, dan Storage Drivers). Sumber: User:Maklaan, <a href="https://commons.wikimedia.org/wiki/File:Docker-linux-interfaces.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (Public Domain).</figcaption>
</figure>

---

## 2. Arsitektur Docker

<figure>

![Logo Docker Container Engine](/images/enrichment/docker-logo.svg)

<figcaption>Docker Container Engine. Sumber: dotCloud, Inc., <a href="https://commons.wikimedia.org/wiki/File:Docker_(container_engine)_logo.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (Apache License 2.0).</figcaption>
</figure>

```mermaid
flowchart LR
    CLI[Docker Client CLI] -->|REST API / Unix Socket| D[Docker Daemon: dockerd]
    D --> RT[containerd + runc]
    RT --> C1[Container 1]
    RT --> C2[Container 2]
    D <-->|pull / push| REG[(Docker Registry / Docker Hub)]
```

1. **Docker Client (`docker`):** CLI yang mengirim perintah ke Docker Daemon melalui REST API (`/var/run/docker.sock`).
2. **Docker Daemon (`dockerd`):** Proses latar belakang (*daemon*) yang mengelola *images*, *containers*, *networks*, dan *volumes*.
3. **Docker Objects:**
   - **Dockerfile:** Resep teks deklaratif untuk membangun sebuah *image*.
   - **Docker Image:** Template *read-only* bersifat *immutable* yang tersusun atas *layers* (`username/repo:tag`).
   - **Docker Container:** Instansiasi aktif (*running instance*) dari sebuah *image* beserta lapisan *writable* di atasnya.
4. **Docker Registry:** Repositori penyimpanan dan distribusi image (publik seperti **Docker Hub** / **GHCR**, maupun privat).

---

## 3. Perintah Dasar Docker CLI

```bash
# 1. Unduh image resmi dari Docker Hub
docker pull alpine:latest

# 2. Jalankan container secara interaktif (-it) dan otomatis hapus saat keluar (--rm)
docker run -it --rm --name test-alpine alpine:latest /bin/sh

# 3. Jalankan web server nginx di background (-d) dengan port forwarding host:container
docker run -d --name web-demo -p 8080:80 nginx:alpine

# 4. Inspeksi container aktif, log, dan masuk ke shell di dalamnya
docker ps -a
docker logs -f web-demo
docker exec -it web-demo /bin/sh

# 5. Hentikan dan bersihkan container
docker stop web-demo && docker rm web-demo
```

::: tip Lanjut ke Praktik
Di halaman berikutnya, kita akan membangun image sendiri dengan **Dockerfile**, mengorkestrasi layanan multi-container dengan **Docker Compose**, serta mengelola data persisten dan integrasi **FUSE** di [Dockerfile, Compose & Data Mount](/enrichment/docker-lab).
:::
