# Lab 1: Bash Scripting, Cron & AWK

> **Sumber Modul:** Diolah dari [arsitektur-jaringan-komputer/Modul-Sisop — Modul 1](https://github.com/arsitektur-jaringan-komputer/Modul-Sisop/tree/master/Modul1).

## Capaian Praktikum
1. Menguasai navigasi terminal Linux, konsep *user*, serta *file permission* (`chmod`, `chown`).
2. Mampu menulis *Bash script* modular dengan variabel, *redirection*, *pipe*, percabangan, perulangan, dan fungsi untuk otomatisasi proses.
3. Mampu menjadwalkan eksekusi skrip secara otomatis dengan **Cron Jobs** dan memproses data teks/log dengan **AWK**.

---

## 1. Perintah Dasar & Hak Akses (Permissions)

Setiap berkas dan direktori di Linux memiliki tiga grup izin: **User (owner)**, **Group**, dan **Others**, masing-masing terdiri dari bit `r` (4 = read), `w` (2 = write), dan `x` (1 = execute).

| Mode Oktal | Simbolik | Arti |
| :--- | :--- | :--- |
| `755` | `rwxr-xr-x` | Pemilik penuh; grup & lainnya baca + eksekusi (umum untuk skrip/direktori) |
| `644` | `rw-r--r--` | Pemilik baca/tulis; grup & lainnya hanya baca (umum untuk file konfigurasi) |
| `700` | `rwx------` | Hanya pemilik yang memiliki akses penuh (privat) |

```bash
chmod 755 backup.sh          # Mengubah hak akses ke rwxr-xr-x
chmod +x backup.sh           # Menambahkan izin eksekusi
chown user1:group1 data.log  # Mengubah pemilik & grup file
```

## 2. Redirection, Pipeline, dan Wildcard

Shell UNIX mengandalkan komposisi perintah kecil yang dihubungkan melalui **standard streams** (`stdin = 0`, `stdout = 1`, `stderr = 2`).

<figure>

![Konsep UNIX Pipeline menghubungkan stdout ke stdin](/images/practicum/unix-pipeline.svg)

<figcaption>Alur UNIX Pipeline: keluaran standar (stdout) dari satu proses menjadi masukan standar (stdin) proses berikutnya. Sumber: XcepticZP &amp; TuukkaH, <a href="https://commons.wikimedia.org/wiki/File:Pipeline.svg" target="_blank" rel="noopener">Wikimedia Commons</a> (Public Domain).</figcaption>
</figure>

```bash
ls -l > dir.txt              # Timpa stdout ke dir.txt
ls -la >> dir.txt            # Tambahkan (append) stdout ke dir.txt
rm nonexistent 2> error.log  # Arahkan stderr ke error.log
ps aux | grep nginx | sort   # Rantai pipeline antar proses
ls a[dp]a.txt                # Wildcard cocok dengan ada.txt atau apa.txt
```

## 3. Pemrograman Shell (Bash Scripting)

Setiap skrip Bash diawali *shebang* `#!/usr/bin/env bash` (atau `#!/bin/bash`).

### Variabel Spesial & Quoting

| Variabel | Makna |
| :--- | :--- |
| `$0` | Nama berkas skrip yang sedang dieksekusi |
| `$1`, `$2`, ... | Argumen posisi ke-1, ke-2, dst. |
| `$#` / `$@` | Jumlah argumen / seluruh argumen terpisah |
| `$?` | *Exit status* perintah terakhir (`0` = sukses) |
| `$$` | Process ID (PID) dari shell saat ini |

- **Single quote (`'...'`):** Semua karakter diperlakukan literal (tidak mengevaluasi `$var`).
- **Double quote (`"..."`):** Mengevaluasi variabel `$var` dan *command substitution* `$(...)` sekaligus menjaga spasi.

### Contoh Skrip Otomatisasi Monitoring Proses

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
    printf "[%s] OK: %s berjalan (%d instance)\n" "$(date '+%F %T')" "$name" "$count" | tee -a "$LOG_FILE"
  else
    printf "[%s] WARN: %s tidak ditemukan!\n" "$(date '+%F %T')" "$name" | tee -a "$LOG_FILE"
  fi
}

for svc in "$TARGET_PROC" "cron"; do
  check_process "$svc"
done
```

Jalankan dengan:
```bash
chmod +x monitor.sh
./monitor.sh bash
```

## 4. Otomatisasi Terjadwal dengan Cron Jobs

**Cron** adalah daemon latar belakang Linux yang mengeksekusi perintah sesuai jadwal di tabel `crontab`.

```bash
crontab -e   # Edit crontab milik user aktif
crontab -l   # Lihat daftar cron job aktif
```

Format 5 kolom ekspresi cron:
```text
┌───────────── menit (0 - 59)
│ ┌───────────── jam (0 - 23)
│ │ ┌───────────── tanggal dalam bulan (1 - 31)
│ │ │ ┌───────────── bulan (1 - 12)
│ │ │ │ ┌───────────── hari dalam minggu (0 - 6, 0 = Minggu)
* * * * *  /path/to/command
```

Contoh jadwal praktis:
```bash
# Jalankan skrip monitoring setiap 5 menit
*/5 * * * * /home/student/scripts/monitor.sh nginx >> /home/student/cron.log 2>&1

# Arsipkan log setiap Minggu pukul 00:00
0 0 * * 0 tar -czf /home/student/backup-$(date +\%F).tar.gz /var/log/myapp
```

::: warning Catatan Environment Cron
Cron berjalan dengan `$PATH` minimal (`/usr/bin:/bin`). Selalu gunakan **path absolut** untuk skrip dan berkas keluaran di dalam `crontab`.
:::

## 5. Pemrosesan Teks & Log dengan AWK

**AWK** memindai berkas baris demi baris, memecah tiap baris menjadi kolom (`$1`, `$2`, ..., `$NF`, dengan `$0` sebagai seluruh baris), lalu menjalankan aksi untuk baris yang cocok dengan pola.

Sintaks dasar:
```bash
awk -F',' 'BEGIN { aksi_awal } /pola/ { aksi } END { aksi_akhir }' data.csv
```

Contoh analisis file `kerajaan.txt` (atau berkas CSV/log):
```bash
# Menghitung kemunculan pola dan mencetak kolom 1 & 2
awk '
BEGIN { print "=== Analisis Data ===" }
/sanjaya/ { print $1, "-", $2; count++ }
END { print "Total baris cocok:", count + 0 }
' kerajaan.txt

# Menghitung total pemakaian memori RSS dari output ps aux
ps aux | awk 'NR > 1 { sum += $6 } END { printf "Total RSS: %.2f MB\n", sum / 1024 }'
```

## Latihan Mandiri
1. Buat skrip Bash yang membaca berkas CSV log server dengan `awk`, mengelompokkan jumlah request per status HTTP (`200`, `404`, `500`), lalu menyimpan laporan ke direktori `~/reports/` dengan nama berbasis tanggal.
2. Jadwalkan skrip tersebut via `crontab` agar berjalan otomatis setiap hari pukul `23:55`.
