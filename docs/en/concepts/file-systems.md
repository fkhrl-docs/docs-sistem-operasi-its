# File Systems and I/O Subsystem

> **Curriculum Topic:** `OS/File Systems`

## 1. Bridging I/O Hardware and I/O Software

Before data becomes persistent on storage media, application requests traverse a layered I/O stack:

```mermaid
flowchart TB
    A[User Application: read/write/open] --> B[VFS: Virtual File System]
    B --> C[Concrete File System: ext4 / XFS / Btrfs / FUSE]
    C --> D[Page Cache & Block Layer / I/O Scheduler]
    D --> E[Device Driver: NVMe / SATA / VirtIO]
    E --> F[Hardware Controller & DMA Engine]
    F --> G[Physical Storage: SSD / NVMe / HDD]
```

- **Character Devices:** Stream bytes sequentially without random seeking (e.g., keyboards, terminals `/dev/tty`, `/dev/urandom`).
- **Block Devices:** Store fixed-size blocks addressable at random offsets (e.g., NVMe SSDs `/dev/nvme0n1`, disks `/dev/sda`).
- **DMA (Direct Memory Access):** Allows a hardware controller to transfer bulk data directly between device buffers and RAM without occupying the CPU per byte, raising a hardware interrupt only upon completion.

## 2. The Linux Virtual File System (VFS)

The **Virtual File System (VFS)** exposes a uniform POSIX system call interface (`open`, `read`, `write`, `stat`, `unlink`) across heterogeneous file system implementations (ext4, FAT32, NFS, procfs, FUSE).

VFS revolves around four core kernel data structures:
1. **Superblock:** Describes a mounted file system (type, block size, free inode/block counts, root pointer).
2. **Inode (*Index Node*):** Holds all unique metadata for a file or directory (inode number, size, UID/GID, permissions, timestamps, link count, and data block pointers)—**filenames are not stored in the inode**.
3. **Dentry (*Directory Entry*):** Maps human-readable path components to inodes and caches them in the *dentry cache (dcache)* for fast path traversal.
4. **File Object:** Represents an open file instance belonging to a process (tracking current seek offset and access mode).

## 3. Inode Layout & Block Allocation Strategies

<figure>

![Ext2 inode layout with direct and indirect block pointers](/images/concepts/ext2-inode.svg)

<figcaption>Ext2 inode pointer architecture illustrating 12 direct blocks plus single, double, and triple indirect pointers. Source: timtjtim, <a href="https://commons.wikimedia.org/wiki/File:Ext2-inode.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 4.0).</figcaption>
</figure>

| Allocation Strategy | Mechanism | Strengths | Trade-offs |
| :--- | :--- | :--- | :--- |
| **Contiguous Allocation** | All file blocks occupy sequential disk sectors | Optimal sequential and random read throughput | External fragmentation; resizing files is costly |
| **Linked Allocation (FAT)** | Each block points to the next (or tracked in a File Allocation Table) | No external fragmentation; easy growth | Slow random access (linear pointer traversal) |
| **Indexed Allocation (Inodes / Extents)** | Inode stores direct/indirect pointers or contiguous extent descriptors (ext4) | Fast random access and scales to huge files | Metadata overhead for index blocks |

## 4. Hard Links vs. Symbolic Links (Symlinks)

| Property | Hard Link (`ln src dst`) | Symbolic Link (`ln -s src dst`) |
| :--- | :--- | :--- |
| **Reference Target** | Points directly to the same **inode number** | Special file containing a target **pathname string** |
| **Cross-Filesystem** | No (inode numbers are local to one filesystem) | Yes (works across mounts and filesystems) |
| **If Original Is Deleted** | Data persists as long as link count > 0 | Becomes a dangling (broken) symlink |
| **Directory Linking** | Disallowed for regular users (prevents cycles) | Permitted |

## 5. Crash Consistency & Modern File Systems

Power failures mid-write can leave on-disk metadata inconsistent (e.g., an allocated inode unrecorded in the bitmap). Modern systems prevent corruption via three main approaches:

1. **File System Checker (`fsck`):** Scans the entire volume at boot to repair inconsistencies; prohibitively slow on multi-terabyte drives.
2. **Journaling / Write-Ahead Logging (ext3, ext4, XFS, NTFS):** Records intended metadata/data updates sequentially into a circular journal before applying them in place. Crash recovery replays committed transactions in seconds.
3. **Copy-on-Write / CoW (Btrfs, ZFS):** Never overwrites live blocks in place; updates write to fresh blocks and atomically swap root pointers, enabling instant snapshots and end-to-end checksums.

::: tip Hands-On Practice
Build your own user-space virtual file system in C in [Lab 5: FUSE & Minimal OS Boot](/en/practicum/05-fuse-os).
:::
