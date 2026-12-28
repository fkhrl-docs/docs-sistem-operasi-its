# Sistem Berkas dan Subsistem I/O (File Systems)

> **Topik Kurikulum:** `OS/File Systems`

## 1. Keterhubungan Perangkat Keras I/O dan Perangkat Lunak I/O

Sebelum data tersimpan secara persisten, permintaan aplikasi melewati tumpukan berlapis (*layered I/O stack*):

```mermaid
flowchart TB
    A[User Application: read/write/open] --> B[VFS: Virtual File System]
    B --> C[Concrete File System: ext4 / XFS / Btrfs / FUSE]
    C --> D[Page Cache & Block Layer / I/O Scheduler]
    D --> E[Device Driver: NVMe / SATA / VirtIO]
    E --> F[Hardware Controller & DMA Engine]
    F --> G[Physical Storage: SSD / NVMe / HDD]
```

- **Perangkat Karakter (*Character Devices*):** Mengalirkan byte secara sekuensial tanpa *random seek* (mis. keyboard, terminal `/dev/tty`, `/dev/urandom`).
- **Perangkat Blok (*Block Devices*):** Menyimpan data dalam blok berukuran tetap yang dapat diakses acak (mis. SSD/NVMe `/dev/nvme0n1`, disk `/dev/sda`).
- **DMA (Direct Memory Access):** Memungkinkan *device controller* mentransfer blok data langsung antara perangkat dan RAM tanpa menyibukkan CPU pada setiap byte, lalu mengirim *hardware interrupt* setelah transfer selesai.

## 2. Virtual File System (VFS) di Linux

**Virtual File System (VFS)** menyediakan antarmuka *system call* seragam (`open`, `read`, `write`, `stat`, `unlink`) bagi beragam implementasi sistem berkas (ext4, FAT32, NFS, procfs, FUSE).

VFS bertumpu pada empat objek utama di memori kernel:
1. **Superblock:** Menyimpan metadata sistem berkas yang ter-*mount* (tipe FS, ukuran blok, jumlah inode bebas, pointer ke root).
2. **Inode (*Index Node*):** Merepresentasikan metadata unik tiap berkas atau direktori (nomor inode, ukuran, UID/GID, permission, timestamp, jumlah *hard link*, dan pointer ke blok data) — **nama berkas tidak disimpan di inode**.
3. **Dentry (*Directory Entry*):** Memetakan nama berkas yang mudah dibaca manusia ke nomor inode-nya dan di-cache di *dentry cache* (*dcache*) agar resolusi path cepat.
4. **File Object:** Merepresentasikan berkas yang sedang dibuka oleh suatu proses (menyimpan *file offset* saat ini dan mode buka).

## 3. Struktur Inode & Strategi Alokasi Blok

<figure>

![Struktur inode ext2 dengan direct dan indirect block pointers](/images/concepts/ext2-inode.svg)

<figcaption>Struktur pointer blok pada inode ext2 (12 direct pointers, single, double, dan triple indirect pointers). Sumber: timtjtim, <a href="https://commons.wikimedia.org/wiki/File:Ext2-inode.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 4.0).</figcaption>
</figure>

| Strategi Alokasi | Cara Kerja | Kelebihan | Kekurangan |
| :--- | :--- | :--- | :--- |
| **Contiguous Allocation** | Seluruh blok berkas berurutan di disk | Akses sekuensial & acak sangat cepat | Fragmentasi eksternal; ukuran berkas sulit diperbesar |
| **Linked Allocation (FAT)** | Tiap blok menunjuk blok berikutnya (atau dicatat di tabel FAT) | Tanpa fragmentasi eksternal; mudah diperbesar | Akses acak lambat (harus menelusuri rantai pointer) |
| **Indexed Allocation (Inode / Extents)** | Inode menyimpan pointer langsung (*direct*) dan bertingkat (*indirect*) atau *extents* (ext4) | Mendukung akses acak cepat sekaligus file sangat besar | Overhead penyimpanan blok indeks/metadata |

## 4. Hard Link vs Symbolic Link (Symlink)

| Aspek | Hard Link (`ln src dst`) | Symbolic Link (`ln -s src dst`) |
| :--- | :--- | :--- |
| **Target** | Menunjuk langsung ke **nomor inode** yang sama | Berkas khusus berisi string **path** menuju target |
| **Lintas Partisi / FS** | Tidak bisa (nomor inode hanya unik dalam satu partisi) | Bisa lintas partisi maupun jaringan |
| **Jika Berkas Asal Dihapus** | Data tetap utuh selama *link count* > 0 | Menjadi *dangling/broken symlink* |
| **Target Direktori** | Umumnya dilarang (mencegah siklus graf) | Diizinkan |

## 5. Crash Consistency & Sistem Berkas Modern

Ketika listrik padam saat penulisan metadata (mis. inode sudah dialokasikan, tetapi *bitmap* belum diperbarui), sistem berkas bisa menjadi tidak konsisten. Pendekatan penyelesaiannya:

1. **File System Checker (`fsck`):** Memindai seluruh partisi saat boot untuk memperbaiki inkonsistensi. Sangat lambat pada disk berkapasitas terabyte.
2. **Journaling / Write-Ahead Logging (ext3, ext4, XFS, NTFS):** Menulis deskripsi transaksi ke area *journal* terlebih dahulu sebelum memperbarui struktur utama. Saat crash, kernel cukup memutar ulang (*replay*) transaksi jurnal yang sudah *commit* dalam hitungan detik.
3. **Copy-on-Write / CoW (Btrfs, ZFS):** Tidak pernah menimpa blok data aktif secara *in-place*; perubahan ditulis ke blok baru dan pointer root diganti secara atomik, sekaligus mendukung *snapshot* instan dan deteksi *bit-rot* dengan *checksum*.

::: tip Praktik Langsung
Pelajari cara mengimplementasikan sistem berkas kustom di *user space* menggunakan **FUSE** pada [Lab 5: FUSE & Sistem Operasi Dasar](/practicum/05-fuse-os).
:::
