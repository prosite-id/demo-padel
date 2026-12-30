// Pemeriksaan statis kesiapan responsif dan lintas peramban. Pengujian di
// peramban nyata dicatat di docs/pengujian-responsif.md; di sini dijaga
// aturan CSS/HTML yang menjadi syarat tampilan benar di semua ukuran layar.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const WEB = path.join(__dirname, '..');
const HALAMAN = ['index.html', 'layanan.html', 'detail.html'];
const css = fs.readFileSync(path.join(WEB, 'css', 'style.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

// Isi blok `@media (<kondisi>) { ... }` pertama yang kondisinya cocok.
function blokMedia(kondisi) {
  const awal = css.indexOf('@media (' + kondisi + ')');
  assert.notEqual(awal, -1, 'media query ' + kondisi + ' tidak ada');
  let i = css.indexOf('{', awal);
  const mulai = i + 1;
  let dalam = 1;
  while (dalam > 0 && ++i < css.length) {
    if (css[i] === '{') dalam++;
    else if (css[i] === '}') dalam--;
  }
  return css.slice(mulai, i);
}

test('setiap halaman memuat meta viewport dan lang', () => {
  for (const h of HALAMAN) {
    const isi = fs.readFileSync(path.join(WEB, h), 'utf8');
    assert.ok(isi.includes('<meta name="viewport" content="width=device-width, initial-scale=1">'), h);
    assert.ok(!/maximum-scale|user-scalable\s*=\s*no/i.test(isi), h + ': zoom pengguna tidak boleh dikunci');
    assert.ok(/<html lang="id">/.test(isi), h);
  }
});

test('CSS mobile first: media query lebar hanya memakai min-width', () => {
  const lebar = css.match(/@media[^{]*\b(?:min|max)-width/g) || [];
  assert.ok(lebar.length >= 2);
  for (const m of lebar) assert.ok(/min-width/.test(m), m);
});

test('breakpoint 640px dan 960px menambah kolom grid dan tata letak detail', () => {
  const tablet = blokMedia('min-width: 640px');
  const desktop = blokMedia('min-width: 960px');
  assert.match(tablet, /\.grid\s*\{\s*grid-template-columns:\s*repeat\(2,/);
  assert.match(tablet, /\.tombol-menu\s*\{\s*display:\s*none/);
  assert.match(desktop, /\.grid\s*\{\s*grid-template-columns:\s*repeat\(3,/);
  assert.match(desktop, /\.detail\s*\{\s*grid-template-columns:\s*minmax\(0,\s*2fr\)\s*minmax\(0,\s*1fr\)/);
});

test('grid memakai minmax(0, …) agar teks panjang tidak melebarkan halaman', () => {
  for (const m of css.matchAll(/grid-template-columns:\s*([^;]+);/g)) {
    // Buang semua minmax(0, …) yang sah; sisa "fr" berarti ada kolom yang bisa melebar.
    const sisa = m[1].replace(/minmax\(0,\s*\d*fr\)/g, '');
    assert.doesNotMatch(sisa, /\dfr\b/,'kolom fr tanpa minmax(0, …): ' + m[1]);
  }
  assert.match(css, /\.bar-cari\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.match(css, /\.detail > \*, \.grid > \*, \.bar-cari > \*\s*\{\s*min-width:\s*0/);
});

test('tidak ada lebar tetap yang memicu geser horizontal', () => {
  assert.doesNotMatch(css, /\b100vw\b/);
  for (const m of css.matchAll(/(?<![-\w])width:\s*(\d+(?:\.\d+)?)px/g)) {
    assert.ok(Number(m[1]) <= 1, 'width tetap ' + m[0]); // hanya sr-only (1px)
  }
  assert.match(css, /\.pembungkus\s*\{\s*width:\s*min\(1100px,\s*100%\s*-\s*2rem\)/);
});

test('target sentuh: kontrol interaktif setinggi minimal 44px', () => {
  for (const selektor of ['\\.nav a', '\\.tombol-menu', '\\.chip']) {
    const aturan = css.match(new RegExp('(?:^|\\n)\\s*' + selektor + '\\s*\\{([^}]*)\\}'));
    assert.ok(aturan, selektor);
    assert.match(aturan[1], /min-height:\s*44px/, selektor);
  }
});

test('efek hover kartu hanya untuk perangkat dengan pointer hover (bukan layar sentuh)', () => {
  const hover = blokMedia('hover: hover');
  assert.match(hover, /\.kartu:hover\s*\{[^}]*transform:\s*translateY/);
  const luar = css.replace(hover, '');
  assert.doesNotMatch(luar, /\.kartu:hover\s*\{[^}]*transform:\s*translateY/);
});

test('kompatibilitas Safari/iOS: text-size-adjust dan appearance input pencarian', () => {
  assert.match(css, /html\s*\{[^}]*-webkit-text-size-adjust:\s*100%/);
  assert.match(css, /\.form-cari input\s*\{[^}]*-webkit-appearance:\s*none;\s*appearance:\s*none/);
  assert.match(css, /\.bar-cari input\s*\{[^}]*-webkit-appearance:\s*none;\s*appearance:\s*none/);
});

test('input memakai ukuran font minimal 16px (mencegah zoom otomatis iOS)', () => {
  assert.doesNotMatch(css, /body\s*\{[^}]*font-size/);
  for (const m of css.matchAll(/(?:input|select|textarea)[^{]*\{([^}]*)\}/g)) {
    const ukuran = m[1].match(/(?<![-\w])font-size:\s*([\d.]+)(px|rem)/);
    if (ukuran) assert.ok(ukuran[2] === 'rem' ? ukuran[1] >= 1 : ukuran[1] >= 16, m[0]);
  }
});

test('animasi dihormati preferensi reduced motion', () => {
  const blok = blokMedia('prefers-reduced-motion: reduce');
  assert.match(blok, /transition:\s*none/);
});
