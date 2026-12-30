const test = require('node:test');
const assert = require('node:assert/strict');
const { KATEGORI, LAYANAN } = require('../js/data.js');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../js/layanan.js');

test('data: id unik dan kategori valid', () => {
  const ids = LAYANAN.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const l of LAYANAN) {
    assert.ok(KATEGORI.includes(l.kategori), l.id);
    assert.ok(l.syarat.length > 0 && l.langkah.length > 0, l.id);
  }
});

test('filterLayanan: tanpa filter mengembalikan semua', () => {
  assert.equal(L.filterLayanan(LAYANAN, {}).length, LAYANAN.length);
});

test('filterLayanan: kata kunci tidak peka huruf besar dan mencari ringkasan', () => {
  const hasil = L.filterLayanan(LAYANAN, { kata: '  LEGALISIR ' });
  assert.deepEqual(hasil.map((l) => l.id), ['legalisir-ijazah-rapor']);
  assert.ok(L.filterLayanan(LAYANAN, { kata: 'keluhan' }).some((l) => l.id === 'pengaduan'));
});

test('filterLayanan: kategori dan kata digabung; tak ada hasil -> kosong', () => {
  const surat = L.filterLayanan(LAYANAN, { kategori: 'Surat' });
  assert.ok(surat.length > 0 && surat.every((l) => l.kategori === 'Surat'));
  assert.deepEqual(L.filterLayanan(LAYANAN, { kategori: 'Surat', kata: 'legalisir' }), []);
  assert.deepEqual(L.filterLayanan(LAYANAN, { kata: 'tidak-ada-layanan-ini' }), []);
});

test('cariLayanan', () => {
  assert.equal(L.cariLayanan(LAYANAN, 'pengaduan').nama, 'Pengaduan dan Pertanyaan');
  assert.equal(L.cariLayanan(LAYANAN, 'xyz'), null);
  assert.equal(L.cariLayanan(LAYANAN, undefined), null);
});

test('layananTerkait: sekategori lebih dulu, tanpa layanan itu sendiri', () => {
  const hasil = L.layananTerkait(LAYANAN, 'surat-keterangan-siswa-aktif', 3);
  assert.equal(hasil.length, 3);
  assert.equal(hasil[0].id, 'surat-pindah-mutasi-siswa');
  assert.ok(hasil.every((l) => l.id !== 'surat-keterangan-siswa-aktif'));
  assert.equal(L.layananTerkait(LAYANAN, 'tidak-ada', 2).length, 2);
});

test('layananUnggulan: yang bertanda lebih dulu, lalu dilengkapi sampai jumlah', () => {
  const hasil = L.layananUnggulan(LAYANAN, 3);
  assert.equal(hasil.length, 3);
  assert.ok(hasil.every((l) => l.unggulan === true));
  const daftar = [{ id: 'a' }, { id: 'b', unggulan: true }, { id: 'c' }];
  assert.deepEqual(L.layananUnggulan(daftar, 2).map((l) => l.id), ['b', 'a']);
  assert.deepEqual(L.layananUnggulan([], 3), []);
});

test('kategoriBeranda: jumlah per kategori, tautan terfilter, kategori kosong dilewati', () => {
  const hasil = L.kategoriBeranda(LAYANAN, KATEGORI);
  assert.equal(hasil.length, KATEGORI.length);
  const surat = hasil.find((k) => k.nama === 'Surat');
  assert.equal(surat.jumlah, LAYANAN.filter((l) => l.kategori === 'Surat').length);
  assert.equal(surat.href, 'layanan.html?kategori=Surat');
  assert.equal(L.bacaQuery(surat.href.slice('layanan.html'.length)).kategori, 'Surat');
  assert.deepEqual(L.kategoriBeranda(LAYANAN, ['Surat', 'Tidak Ada']).map((k) => k.nama), ['Surat']);
});

test('formatEstimasi', () => {
  assert.equal(L.formatEstimasi({ min: 0, max: 0 }), 'Hari yang sama');
  assert.equal(L.formatEstimasi({ min: 2, max: 2 }), '2 hari kerja');
  assert.equal(L.formatEstimasi({ min: 0, max: 1 }), 'Maksimal 1 hari kerja');
  assert.equal(L.formatEstimasi({ min: 1, max: 3 }), '1–3 hari kerja');
  assert.equal(L.formatEstimasi(undefined), 'Belum ditentukan');
});

test('bacaQuery dan buatQuery', () => {
  assert.deepEqual(L.bacaQuery('?q=surat+pindah&kategori=Dokumen%20Akademik'), {
    q: 'surat pindah',
    kategori: 'Dokumen Akademik'
  });
  assert.deepEqual(L.bacaQuery(''), {});
  assert.deepEqual(L.bacaQuery('?q=%E0%A4%A&id=a'), { id: 'a' });
  assert.equal(L.buatQuery({ q: '', kategori: '' }), '');
  assert.equal(L.buatQuery({ q: 'a b', kategori: 'Surat' }), '?q=a%20b&kategori=Surat');
  const id = 'a&b=c';
  assert.equal(L.bacaQuery(L.buatQuery({ id })).id, id);
});

test('filterLayanan: kata kunci majemuk, semua kata harus cocok dengan urutan bebas', () => {
  assert.deepEqual(L.filterLayanan(LAYANAN, { kata: 'pindah surat' }).map((l) => l.id), ['surat-pindah-mutasi-siswa']);
  assert.deepEqual(L.filterLayanan(LAYANAN, { kata: 'surat legalisir' }), []);
  assert.equal(L.filterLayanan(LAYANAN, { kata: '   ' }).length, LAYANAN.length);
});

test('keadaanDaftar: membaca q dan kategori, kategori tak dikenal diabaikan', () => {
  assert.deepEqual(L.keadaanDaftar('?q=izin&kategori=Perizinan', KATEGORI), { kata: 'izin', kategori: 'Perizinan' });
  assert.deepEqual(L.keadaanDaftar('?kategori=Palsu', KATEGORI), { kata: '', kategori: '' });
  assert.deepEqual(L.keadaanDaftar('', KATEGORI), { kata: '', kategori: '' });
});

test('urlDaftar: tanpa filter polos, dengan filter dapat dibaca kembali', () => {
  assert.equal(L.urlDaftar({ kata: '', kategori: '' }), 'layanan.html');
  const keadaan = { kata: 'surat pindah', kategori: 'Surat' };
  const url = L.urlDaftar(keadaan);
  assert.deepEqual(L.keadaanDaftar(url.slice('layanan.html'.length), KATEGORI), keadaan);
});

test('layanan.html: wadah yang diisi halaman.js ada dan skrip dimuat berurutan', () => {
  const isi = fs.readFileSync(path.join(__dirname, '..', 'layanan.html'), 'utf8');
  assert.ok(isi.includes('data-halaman="daftar"'));
  for (const id of ['form-cari', 'cari', 'filter-kategori', 'jumlah', 'grid-layanan', 'kosong', 'atur-ulang']) {
    assert.ok(isi.includes(`id="${id}"`), id);
  }
  const urut = ['js/layout.js', 'js/data.js', 'js/layanan.js', 'js/halaman.js'].map((s) => isi.indexOf(s));
  assert.ok(urut.every((i) => i !== -1) && urut.every((i, n) => n === 0 || i > urut[n - 1]));
});

test('urlDetail menunjuk ke detail.html dan dapat dibaca kembali', () => {
  const url = L.urlDetail('pengaduan');
  assert.equal(url, 'detail.html?id=pengaduan');
  assert.equal(L.cariLayanan(LAYANAN, L.bacaQuery(url.slice('detail.html'.length)).id).id, 'pengaduan');
});

test('tampilanDetail: id valid memberi layanan, judul, tautan kategori, dan layanan terkait', () => {
  const t = L.tampilanDetail(LAYANAN, '?id=surat-pindah-mutasi-siswa');
  assert.equal(t.ditemukan, true);
  assert.equal(t.layanan.id, 'surat-pindah-mutasi-siswa');
  assert.equal(t.judul, 'Surat Pindah / Mutasi Siswa – EPTSP Sekolah');
  assert.equal(t.urlKategori, 'layanan.html?kategori=Surat');
  assert.equal(t.terkait.length, 3);
  assert.ok(t.terkait.every((l) => l.id !== t.layanan.id));
});

test('tampilanDetail: id kosong, tak dikenal, atau tanpa query -> tidak ditemukan', () => {
  for (const search of ['', '?id=', '?id=xyz', '?q=surat']) {
    const t = L.tampilanDetail(LAYANAN, search);
    assert.equal(t.ditemukan, false, search);
    assert.equal(t.layanan, null);
    assert.deepEqual(t.terkait, []);
    assert.equal(t.judul, 'Layanan tidak ditemukan – EPTSP Sekolah');
  }
});

test('tampilanDetail: setiap tautan dari urlDetail membuka layanan yang sama', () => {
  for (const l of LAYANAN) {
    const url = L.urlDetail(l.id);
    assert.equal(L.tampilanDetail(LAYANAN, url.slice('detail.html'.length)).layanan.id, l.id);
  }
});

test('detail.html: wadah yang diisi halaman.js ada dan skrip dimuat berurutan', () => {
  const isi = fs.readFileSync(path.join(__dirname, '..', 'detail.html'), 'utf8');
  assert.ok(isi.includes('data-halaman="detail"'));
  const ids = [
    'tidak-ada', 'isi-detail', 'd-remah', 'd-kategori', 'd-nama', 'd-ringkas', 'd-deskripsi',
    'd-syarat', 'd-langkah', 'd-estimasi', 'bagian-terkait', 'd-terkait'
  ];
  for (const id of ids) assert.ok(isi.includes(`id="${id}"`), id);
  const urut = ['js/layout.js', 'js/data.js', 'js/layanan.js', 'js/halaman.js'].map((s) => isi.indexOf(s));
  assert.ok(urut.every((i) => i !== -1) && urut.every((i, n) => n === 0 || i > urut[n - 1]));
});
