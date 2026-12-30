# Pengujian responsif lintas perangkat dan peramban

Web EPTSP Sekolah (`web/`) bersifat statis dan mobile first. Breakpoint: **640px** (tablet: 2 kolom, menu terbentang) dan **960px** (desktop: 3 kolom, detail 2 kolom).

## Yang diuji otomatis

`npm test` menjalankan `web/test/responsif.test.js`, yang membaca `web/css/style.css` dan halaman HTML:

- meta viewport + `lang` di setiap halaman, zoom pengguna tidak dikunci;
- media query lebar hanya `min-width` (mobile first), breakpoint 640/960 mengatur kolom grid, menu, dan tata letak detail;
- kolom grid memakai `minmax(0, …)` dan anak grid `min-width: 0`, sehingga teks panjang tidak memicu geser horizontal; tidak ada `100vw` atau lebar piksel tetap;
- target sentuh (menu, chip) minimal 44px; efek hover kartu hanya pada perangkat dengan pointer hover;
- Safari/iOS: `text-size-adjust`, `appearance: none` pada input pencarian, font input tidak di bawah 16px;
- animasi menghormati `prefers-reduced-motion`.

Pemeriksaan ini statis. Ia tidak menggantikan uji di peramban dan perangkat nyata.

## Matriks uji manual

Belum dijalankan. Lingkungan pengerjaan task ini tidak punya peramban. Centang dan isi hasil saat dijalankan.

| Lingkungan | Lebar acuan | Beranda | Daftar | Detail |
|---|---|---|---|---|
| Chrome Android (ponsel kecil) | 360 | [ ] | [ ] | [ ] |
| Safari iOS (iPhone) | 390 | [ ] | [ ] | [ ] |
| Safari iPadOS (potret / lanskap) | 768 / 1024 | [ ] | [ ] | [ ] |
| Chrome desktop | 1280 dan 1920 | [ ] | [ ] | [ ] |
| Firefox desktop | 1280 | [ ] | [ ] | [ ] |
| Safari macOS | 1280 | [ ] | [ ] | [ ] |
| Edge desktop | 1280 | [ ] | [ ] | [ ] |

Periksa di tiap sel:

1. Tidak ada geser horizontal (lebar 320px sampai 1920px, termasuk zoom 200%).
2. Menu lipat di bawah 640px: buka/tutup, `Esc` menutup, fokus kembali ke tombol.
3. Grid layanan 1 / 2 / 3 kolom sesuai breakpoint; filter kategori dan pencarian berfungsi.
4. Detail: panel ringkasan di bawah konten (<960px) dan di samping (≥960px); layanan tidak ditemukan tampil benar.
5. Layar diputar (landscape) tanpa teks membesar sendiri; input tidak memicu zoom di iOS.
6. Navigasi keyboard dan tautan "Lewati ke konten utama" terlihat saat fokus.
