const test = require('node:test');
const assert = require('node:assert/strict');
const { KATEGORI, LAYANAN } = require('../js/data.js');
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

test('urlDetail menunjuk ke detail.html dan dapat dibaca kembali', () => {
  const url = L.urlDetail('pengaduan');
  assert.equal(url, 'detail.html?id=pengaduan');
  assert.equal(L.cariLayanan(LAYANAN, L.bacaQuery(url.slice('detail.html'.length)).id).id, 'pengaduan');
});
