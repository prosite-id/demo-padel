// Kerangka bersama semua halaman: tautan lewati, header dengan navigasi (menu
// lipat di layar kecil), dan footer. Daftar menu dan penentuan menu aktif
// berupa fungsi murni agar bisa diuji; sisipan ke DOM memakai textContent.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EptspLayout = factory(root.document);
})(typeof self !== 'undefined' ? self : this, function (doc) {
  var MENU = [
    { id: 'beranda', label: 'Beranda', href: 'index.html' },
    { id: 'layanan', label: 'Layanan', href: 'layanan.html' }
  ];

  // Halaman detail layanan berada di bawah menu "Layanan".
  var MENU_HALAMAN = { beranda: 'beranda', daftar: 'layanan', detail: 'layanan' };

  function menuAktif(halaman) {
    return MENU_HALAMAN[halaman] || '';
  }

  function daftarMenu(halaman) {
    var aktif = menuAktif(halaman);
    return MENU.map(function (m) {
      return { id: m.id, label: m.label, href: m.href, aktif: m.id === aktif };
    });
  }

  function el(tag, kelas, teks) {
    var e = doc.createElement(tag);
    if (kelas) e.className = kelas;
    if (teks != null) e.textContent = teks;
    return e;
  }

  function tautanMenu(m) {
    var a = el('a', null, m.label);
    a.href = m.href;
    if (m.aktif) a.setAttribute('aria-current', 'page');
    return a;
  }

  function buatHeader(halaman) {
    var header = el('header', 'header');
    var pembungkus = el('div', 'pembungkus');

    var merek = el('a', 'merek', 'EPTSP ');
    merek.href = 'index.html';
    merek.appendChild(el('span', null, 'Sekolah'));

    var tombol = el('button', 'tombol-menu', 'Menu');
    tombol.type = 'button';
    tombol.setAttribute('aria-expanded', 'false');
    tombol.setAttribute('aria-controls', 'menu-utama');

    var nav = el('nav', 'nav');
    nav.id = 'menu-utama';
    nav.setAttribute('aria-label', 'Navigasi utama');
    daftarMenu(halaman).forEach(function (m) { nav.appendChild(tautanMenu(m)); });

    function atur(terbuka) {
      nav.classList.toggle('terbuka', terbuka);
      tombol.setAttribute('aria-expanded', terbuka ? 'true' : 'false');
    }
    tombol.addEventListener('click', function () {
      atur(tombol.getAttribute('aria-expanded') !== 'true');
    });
    header.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && tombol.getAttribute('aria-expanded') === 'true') {
        atur(false);
        tombol.focus();
      }
    });

    pembungkus.appendChild(merek);
    pembungkus.appendChild(tombol);
    pembungkus.appendChild(nav);
    header.appendChild(pembungkus);
    return header;
  }

  function buatFooter(halaman) {
    var footer = el('footer', 'footer');
    var pembungkus = el('div', 'pembungkus isi-footer');

    var tentang = el('div');
    tentang.appendChild(el('strong', null, 'EPTSP Sekolah'));
    tentang.appendChild(el('p', null, 'Elektronik Pelayanan Terpadu Satu Pintu untuk administrasi sekolah.'));

    var nav = el('nav', 'nav-footer');
    nav.setAttribute('aria-label', 'Navigasi footer');
    daftarMenu(halaman).forEach(function (m) { nav.appendChild(tautanMenu(m)); });

    pembungkus.appendChild(tentang);
    pembungkus.appendChild(nav);
    footer.appendChild(pembungkus);
    return footer;
  }

  function buatLewati() {
    var a = el('a', 'lewati', 'Lewati ke konten utama');
    a.href = '#konten';
    return a;
  }

  // Menyisipkan kerangka ke halaman yang memuat <body data-halaman="…">.
  function pasang() {
    var halaman = doc.body.getAttribute('data-halaman');
    doc.body.insertBefore(buatLewati(), doc.body.firstChild);
    var h = doc.getElementById('header-situs');
    var f = doc.getElementById('footer-situs');
    if (h) h.replaceWith(buatHeader(halaman));
    if (f) f.replaceWith(buatFooter(halaman));
  }

  if (doc && doc.body) pasang();

  return { MENU: MENU, menuAktif: menuAktif, daftarMenu: daftarMenu };
});
