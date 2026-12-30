# Hosting, domain, dan deployment

Satu biner Go menyajikan web statis (`web/`, ditanam ke biner), API (`/api/...`), dan health check (`/health`). Tidak ada basis data atau layanan lain yang perlu disiapkan pada tahap ini.

## Konfigurasi

| Variabel | Fungsi | Bawaan |
|---|---|---|
| `PORT` | Port HTTP yang didengarkan | `8080` |

Lihat `.env.example`. Jangan menaruh nilai rahasia di repositori.

## Build dan jalankan

```sh
docker build -t eptsp-sekolah .
docker run --rm -p 8080:8080 -e PORT=8080 eptsp-sekolah
curl -i http://localhost:8080/health   # 200 ok
```

Tanpa Docker: `go build -o eptsp . && PORT=8080 ./eptsp`.

Saat menerima `SIGTERM`/`SIGINT`, server berhenti menerima koneksi baru dan menunggu permintaan yang sedang berjalan tuntas (paling lama 10 detik) sebelum proses keluar, sehingga aman untuk rilis bergulir. Semua jawaban (web, API, `/health`) membawa header keamanan, termasuk CSP yang hanya mengizinkan aset dari asal sendiri.

## Deployment

1. Bangun image dari `Dockerfile` (CI: `go vet ./...` dan `go test ./...` lebih dulu).
2. Jalankan di platform kontainer pilihan, set `PORT` bila platform menentukannya, dan arahkan health check ke `GET /health`.
3. Pasang TLS di depan aplikasi (reverse proxy atau fitur platform). Aplikasi sendiri hanya melayani HTTP biasa.

## Domain

Belum ditentukan. Yang perlu dikonfirmasi ke klien sebelum go-live:

- [ ] Nama domain (mis. subdomain sekolah atau domain baru) dan siapa pemilik/pembayar registrarnya.
- [ ] Penyedia hosting dan anggaran bulanan.
- [ ] Akses pengelolaan DNS.

Setelah ada: buat record `A`/`AAAA` atau `CNAME` ke hosting, aktifkan sertifikat TLS (mis. Let's Encrypt), dan alihkan HTTP ke HTTPS di proxy.

## Belum dicakup

Penyedia hosting, domain, dan pipeline CD sungguhan belum dipilih sehingga belum dikonfigurasi. Image dan dokumen ini adalah dasar yang siap dipakai begitu keputusan itu ada. Fitur dengan basis data (pengajuan, pelacakan, dasbor petugas) belum ada; saat ditambahkan, dokumentasikan variabel koneksinya di sini dan di `.env.example`.
