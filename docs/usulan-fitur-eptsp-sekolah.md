# Usulan Fitur dan Alur Layanan EPTSP Sekolah

Status: **draf untuk dikonfirmasi klien** (T-191).

EPTSP (Elektronik Pelayanan Terpadu Satu Pintu) Sekolah adalah website tempat
warga sekolah mengajukan dan memantau layanan administrasi di satu tempat.

## Arah dari klien

- Sederhana, tetapi tampilan modern dan keren.
- Responsif di semua perangkat (ponsel, tablet, desktop).
- Pemilihan fitur diserahkan ke tim, disesuaikan dengan kebutuhan EPTSP Sekolah.

Klien belum merinci fitur, jadi semua fitur di bawah adalah **usulan tim**
dan belum disetujui.

## Pengguna

| Peran | Kebutuhan utama |
|---|---|
| Pemohon (siswa, orang tua, alumni) | Mengajukan layanan, mengunggah berkas, memantau status |
| Petugas layanan (TU/admin sekolah) | Memverifikasi berkas, memproses, menerbitkan hasil |
| Kepala sekolah / pimpinan | Menyetujui layanan tertentu, melihat ringkasan |

## Usulan fitur

### Inti (diusulkan masuk versi pertama)

1. **Beranda dan katalog layanan**: daftar layanan dengan deskripsi singkat,
   syarat, dan estimasi waktu.
2. **Formulir pengajuan**: isian dan unggah berkas per layanan, dengan validasi.
3. **Pelacakan status**: cek status lewat nomor tiket (Diajukan, Diverifikasi,
   Diproses, Selesai, Ditolak).
4. **Dasbor petugas**: antrean pengajuan, verifikasi, catatan, dan unggah hasil.
5. **Notifikasi status**: pemberitahuan setiap status berubah. Kanal (email atau
   WhatsApp) perlu dikonfirmasi.
6. **Pengaduan dan pertanyaan (FAQ)**.

### Tambahan (diusulkan sebagai opsi)

- Persetujuan berjenjang oleh kepala sekolah.
- Tanda tangan digital dan kode QR untuk memverifikasi dokumen hasil.
- Laporan dan rekap layanan per bulan.
- Janji temu pengambilan dokumen.

### Contoh layanan awal (perlu dikonfirmasi daftarnya)

Surat keterangan siswa aktif, legalisir ijazah/rapor, surat pindah/mutasi siswa,
pengajuan izin, permohonan data, dan pengaduan.

## Alur layanan

1. Pemohon membuka katalog, memilih layanan, dan membaca syaratnya.
2. Pemohon mengisi formulir, mengunggah berkas, lalu mengirim.
3. Sistem membuat **nomor tiket** dan mengirim konfirmasi.
4. Petugas memeriksa berkas:
   - Lengkap: lanjut ke proses.
   - Kurang: dikembalikan ke pemohon dengan catatan perbaikan, lalu
     pemohon mengirim ulang.
5. Petugas memproses. Bila layanan memerlukan persetujuan, pimpinan menyetujui
   atau menolak (bila fitur opsional dipilih).
6. Hasil diterbitkan. Pemohon mengunduh dokumen atau mengambilnya di sekolah.
7. Pemohon dapat melacak status kapan saja lewat nomor tiket.

## Prinsip tampilan

- Satu tindakan utama per layar, navigasi sedikit, teks jelas.
- Mengutamakan ponsel (*mobile first*), lalu menyesuaikan ke layar lebih besar.
- Warna dan tipografi modern dengan kontras yang terbaca.

## Estimasi

Klien menyetujui estimasi **sekitar 3 bulan**, atau **4 bulan untuk hasil lebih
maksimal**. Percakapan belum memastikan opsi mana yang dipilih.

## Hal yang perlu dikonfirmasi ke klien

1. Opsi waktu yang dipilih: 3 atau 4 bulan?
2. Daftar layanan yang masuk versi pertama.
3. Fitur tambahan mana yang diambil (persetujuan berjenjang, tanda tangan
   digital/QR, laporan, janji temu).
4. Kanal notifikasi: email, WhatsApp, atau keduanya.
5. Apakah pemohon harus punya akun, atau cukup nomor tiket.
6. Siapa saja peran petugas dan pimpinan, dan apakah ada lebih dari satu sekolah.
7. Identitas visual (logo, warna) dan rujukan tampilan yang disukai.
