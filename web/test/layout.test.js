const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Layout = require('../js/layout.js');

test('menuAktif: detail layanan berada di bawah menu Layanan', () => {
  assert.equal(Layout.menuAktif('beranda'), 'beranda');
  assert.equal(Layout.menuAktif('daftar'), 'layanan');
  assert.equal(Layout.menuAktif('detail'), 'layanan');
  assert.equal(Layout.menuAktif('tidak-dikenal'), '');
});

test('daftarMenu: tepat satu menu aktif per halaman', () => {
  for (const h of ['beranda', 'daftar', 'detail']) {
    const aktif = Layout.daftarMenu(h).filter((m) => m.aktif);
    assert.equal(aktif.length, 1, h);
  }
  assert.deepEqual(Layout.daftarMenu('xx').filter((m) => m.aktif), []);
});

test('MENU: setiap tautan menunjuk ke halaman yang ada', () => {
  for (const m of Layout.MENU) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', m.href)), m.href);
  }
});

test('Beranda: wadah yang diisi halaman.js ada dan skrip dimuat berurutan', () => {
  const isi = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(isi.includes('data-halaman="beranda"'));
  for (const id of ['layanan-populer', 'daftar-kategori']) {
    assert.ok(isi.includes(`id="${id}"`), id);
  }
  const urut = ['js/layout.js', 'js/data.js', 'js/layanan.js', 'js/halaman.js'].map((s) => isi.indexOf(s));
  assert.ok(urut.every((i) => i !== -1) && urut.every((i, n) => n === 0 || i > urut[n - 1]));
});

test('halaman memasang kerangka: placeholder, #konten, dan layout.js sebelum halaman.js', () => {
  for (const h of ['index.html', 'layanan.html', 'detail.html']) {
    const isi = fs.readFileSync(path.join(__dirname, '..', h), 'utf8');
    assert.ok(isi.includes('id="header-situs"'), h);
    assert.ok(isi.includes('id="footer-situs"'), h);
    assert.ok(isi.includes('id="konten"'), h);
    const iLayout = isi.indexOf('js/layout.js');
    assert.ok(iLayout !== -1 && iLayout < isi.indexOf('js/halaman.js'), h);
  }
});
