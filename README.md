# Cyberz — Peta Serangan + Pantau Server

Situs statis navy-emas untuk melihat data serangan siber dari sumber publik resmi dan ringkasan status server sendiri.

Judul tab: **Cyberz Peta Serangan Live**

Halaman ini menampilkan **data berkala dan potret waktu ambil**, bukan siaran langsung per detik. Setiap blok angka mencantumkan waktu ambil dan tautan resmi.

## Isi

Tujuh menu:

1. **Ringkasan** — potret serangan vendor, tren ISC SANS bila berhasil diambil, layanan sehat, biaya Oracle $0
2. **Peta Serangan** — peta dunia Natural Earth dengan garis animasi dari cuplikan umpan Check Point, plus tombol besar **Peta Fortinet Live**
3. **Negara** — peringkat penyerang dan tujuan per sumber, Indonesia disorot
4. **Jenis Serangan** — RCE, Information Disclosure, DoS, malware, plus tren ISC bila tersedia
5. **Server Kita** — sembilan layanan, sehat/down, CPU, RAM, disk, uptime, alarm, tanpa IP atau token
6. **CVE Urgent** — katalog CISA KEV dan CVE terbaru NVD
7. **Jadwal dan Tenggat** — Jagoan, Aiven, SSL katalog, Tencent, domain

## Aturan data

- Hanya sumber publik resmi yang ditautkan: Cloudflare Radar dan laporan DDoS, Check Point Threat Map, Kaspersky Cyberthreat Map, FortiGuard Threat Map, Radware Threat Map, CISA KEV, ISC SANS, NVD.
- Angka antar-sumber tidak dicampur.
- Saat halaman dibuka, peramban mencoba mengambil CISA KEV, ISC SANS, dan NVD tanpa kunci atau token. Pengambilan diulang tiap 20 menit.
- Setiap sumber menampilkan waktu ambil terakhir.
- Jika sumber gagal, CORS menolak, atau batas laju tercapai, halaman menampilkan potret cadangan bertanda waktu beserta tautan resmi. Tidak ada angka pengganti yang dikarang.
- Katalog CISA di `cisa.gov` tidak mengirim header CORS. Bila itu terjadi, peramban memakai cermin resmi `cisagov/kev-data` di GitHub, katalog yang sama.
- NVD diambil dari API 2.0 tanpa kunci. Jendela terbit dua hari terakhir, lalu CVE terbaru diurutkan di peramban.
- ISC SANS memakai API publik `dailysummary`, `infocon`, dan `topports`. Bila peramban ditolak, potret cadangan ISC ditampilkan.
- Cloudflare Radar menolak pengambilan otomatis (HTTP 403) saat potret dibuat. Laporan Q3 2026 ditampilkan sebagai laporan kuartalan, terpisah, dengan tautan Radar.
- Fortinet tidak menyediakan umpan angka publik di halaman ini. Tombol **Peta Fortinet Live** membuka `https://fortiguard.fortinet.com/threat-map` di tab baru.
- Peta dasar memakai Natural Earth 110m Admin 0 Countries (domain publik).

## Menjalankan secara lokal

Tidak perlu memasang paket. Dari folder proyek:

```bash
python3 -m http.server 4177 --bind 127.0.0.1
```

Buka `http://127.0.0.1:4177`.

Tombol **Ambil ulang data berkala** mencoba lagi CISA KEV, ISC SANS, dan NVD. Jika gagal, potret bertanda waktu dan tautan resmi tetap tampil. Tombol **Cetak laporan** mencetak laporan gabungan ketujuh menu.

## Hosting

Situs ini statis (HTML, CSS, JS) dan bisa diletakkan di GitHub Pages atau hosting statis lain. Domain konsep `cyberz.indo.dev` disebut gratis sampai 1 Januari 2028; jangan perpanjang bila sudah berbayar.

## Privasi

Halaman Server Kita hanya menampilkan ringkasan. Tidak ada alamat IP, token, atau data login.
