// Data katalog layanan EPTSP Sekolah.
// Daftar layanan, syarat, dan estimasi waktu di bawah ini adalah CONTOH dari
// docs/usulan-fitur-eptsp-sekolah.md dan belum dikonfirmasi klien. Nanti diganti
// oleh respons API dari backend.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EptspData = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var KATEGORI = ['Surat', 'Dokumen Akademik', 'Perizinan', 'Informasi dan Pengaduan'];

  // estimasi: rentang hari kerja. {min: 0, max: 0} berarti diproses pada hari yang sama.
  // unggulan: true menampilkan layanan di Beranda (pilihan contoh, belum berdasar data pengajuan).
  var LAYANAN = [
    {
      id: 'surat-keterangan-siswa-aktif',
      nama: 'Surat Keterangan Siswa Aktif',
      kategori: 'Surat',
      ringkas: 'Bukti bahwa siswa terdaftar dan masih aktif belajar di sekolah.',
      deskripsi:
        'Dipakai untuk keperluan beasiswa, tunjangan orang tua, atau administrasi lain yang meminta bukti status siswa aktif.',
      syarat: ['Kartu pelajar atau NISN', 'Keperluan surat', 'Nama dan kelas siswa saat ini'],
      langkah: ['Isi formulir pengajuan', 'Petugas memeriksa data siswa', 'Surat diterbitkan dan diunduh atau diambil di sekolah'],
      estimasi: { min: 1, max: 2 },
      unggulan: true
    },
    {
      id: 'legalisir-ijazah-rapor',
      nama: 'Legalisir Ijazah dan Rapor',
      kategori: 'Dokumen Akademik',
      ringkas: 'Pengesahan salinan ijazah atau rapor agar sah dipakai sebagai dokumen resmi.',
      deskripsi:
        'Salinan ijazah atau rapor disahkan oleh sekolah. Cocok untuk pendaftaran kuliah, melamar kerja, atau pengurusan lain.',
      syarat: ['Pindaian ijazah atau rapor asli', 'Jumlah salinan yang dibutuhkan', 'Identitas pemohon (siswa atau alumni)'],
      langkah: ['Unggah pindaian dokumen asli', 'Petugas memverifikasi keaslian', 'Salinan dilegalisir, lalu diambil di sekolah'],
      estimasi: { min: 2, max: 3 },
      unggulan: true
    },
    {
      id: 'surat-pindah-mutasi-siswa',
      nama: 'Surat Pindah / Mutasi Siswa',
      kategori: 'Surat',
      ringkas: 'Surat resmi untuk siswa yang pindah ke sekolah lain.',
      deskripsi:
        'Diterbitkan setelah data dan kewajiban siswa di sekolah asal diperiksa. Pengajuan dilakukan oleh orang tua atau wali.',
      syarat: ['Surat permohonan dari orang tua atau wali', 'Nama sekolah tujuan', 'Rapor terakhir', 'Kartu pelajar'],
      langkah: ['Isi formulir dan unggah berkas', 'Petugas memeriksa kelengkapan', 'Pimpinan menyetujui bila diperlukan', 'Surat diterbitkan'],
      estimasi: { min: 3, max: 5 }
    },
    {
      id: 'pengajuan-izin',
      nama: 'Pengajuan Izin',
      kategori: 'Perizinan',
      ringkas: 'Ajukan izin tidak masuk sekolah atau izin kegiatan secara daring.',
      deskripsi:
        'Sampaikan alasan dan lampiran pendukung, misalnya surat dokter. Status izin dapat dipantau lewat nomor tiket.',
      syarat: ['Tanggal izin', 'Alasan izin', 'Lampiran pendukung bila ada'],
      langkah: ['Isi formulir izin', 'Petugas atau wali kelas memeriksa', 'Keputusan izin diberitahukan'],
      estimasi: { min: 0, max: 1 },
      unggulan: true
    },
    {
      id: 'permohonan-data',
      nama: 'Permohonan Data',
      kategori: 'Informasi dan Pengaduan',
      ringkas: 'Minta data atau informasi sekolah yang dapat dibagikan.',
      deskripsi:
        'Untuk kebutuhan penelitian, laporan, atau keperluan lain. Data yang bersifat pribadi hanya diberikan kepada yang berhak.',
      syarat: ['Identitas pemohon', 'Data yang diminta', 'Tujuan penggunaan data'],
      langkah: ['Isi formulir permohonan', 'Petugas menilai data yang dapat diberikan', 'Data dikirim atau diambil di sekolah'],
      estimasi: { min: 3, max: 7 }
    },
    {
      id: 'pengaduan',
      nama: 'Pengaduan dan Pertanyaan',
      kategori: 'Informasi dan Pengaduan',
      ringkas: 'Sampaikan keluhan, saran, atau pertanyaan kepada sekolah.',
      deskripsi:
        'Setiap pengaduan mendapat nomor tiket sehingga tindak lanjutnya dapat dipantau.',
      syarat: ['Uraian pengaduan atau pertanyaan', 'Kontak yang dapat dihubungi', 'Bukti pendukung bila ada'],
      langkah: ['Tulis pengaduan', 'Petugas menindaklanjuti', 'Jawaban disampaikan lewat kontak pemohon'],
      estimasi: { min: 1, max: 3 }
    }
  ];

  return { KATEGORI: KATEGORI, LAYANAN: LAYANAN };
});
