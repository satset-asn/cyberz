# Cyberz — Peta Serangan + Pantau Server

Situs statis navy-emas untuk melihat potret peta serangan siber dari sumber publik resmi dan ringkasan status server sendiri.

Judul tab: **Cyberz Peta Serangan Live**

Halaman ini menampilkan **snapshot / potret waktu ambil**, bukan siaran langsung penuh. Setiap blok angka mencantumkan waktu ambil dan tautan resmi.

## Isi

Tujuh menu:

1. **Ringkasan** — serangan pada snapshot, penyerang teratas, tujuan teratas, layanan sehat, biaya Oracle $0
2. **Peta Serangan** — peta dunia Natural Earth dengan garis animasi dari cuplikan umpan Check Point, plus tautan peta resmi
3. **Negara** — peringkat penyerang dan tujuan per sumber, Indonesia disorot
4. **Jenis Serangan** — RCE, Information Disclosure, DoS, malware
5. **Server Kita** — sembilan layanan, sehat/down, CPU, RAM, disk, uptime, alarm, tanpa IP atau token
6. **CVE Urgent** — celah KEV CISA yang relevan, status tenggat tambalan
7. **Jadwal dan Tenggat** — Jagoan, Aiven, SSL katalog, Tencent, domain

## Aturan data

- Hanya sumber publik resmi yang ditautkan: Cloudflare Radar dan laporan DDoS, Check Point Threat Map, Kaspersky Cyberthreat Map, FortiGuard Threat Map, Radware Threat Map, CISA KEV, NVD.
- Angka antar-sumber tidak dicampur.
- Setiap blok angka menampilkan waktu ambil snapshot.
- Jika sumber gagal, halaman menampilkan tautan resmi tanpa angka pengganti.
- Cloudflare Radar menolak pengambilan otomatis (HTTP 403) saat snapshot dibuat. Laporan Q3 2026 ditampilkan sebagai laporan kuartalan, terpisah, dengan tautan Radar.
- Fortinet tidak menyediakan umpan angka publik yang berhasil diambil, jadi hanya tautan peta resmi yang ditampilkan.
- Peta dasar memakai Natural Earth 110m Admin 0 Countries (domain publik).

## Menjalankan secara lokal

Tidak perlu memasang paket. Dari folder proyek:

```bash
python3 -m http.server 4177 --bind 127.0.0.1
```

Buka `http://127.0.0.1:4177`.

Tombol **Coba ambil ulang snapshot** mencoba mengambil ulang Check Point dan katalog CISA KEV. Jika gagal, snapshot dan tautan resmi tetap tampil. Tombol **Cetak laporan** mencetak laporan gabungan ketujuh menu.

## Hosting

Situs ini statis (HTML, CSS, JS) dan bisa diletakkan di GitHub Pages atau hosting statis lain. Domain konsep `cyberz.indo.dev` disebut gratis sampai 1 Januari 2028; jangan perpanjang bila sudah berbayar.

## Privasi

Halaman Server Kita hanya menampilkan ringkasan. Tidak ada alamat IP, token, atau data login.
