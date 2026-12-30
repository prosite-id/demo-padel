// Merender Beranda, Daftar Layanan, dan Detail Layanan. Semua teks disisipkan
// lewat textContent agar data tidak pernah diperlakukan sebagai HTML.
(function () {
  var L = window.EptspLayanan;
  var D = window.EptspData;

  function el(tag, kelas, teks) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (teks != null) e.textContent = teks;
    return e;
  }

  function kartuLayanan(l) {
    var a = el('a', 'kartu');
    a.href = L.urlDetail(l.id);
    a.appendChild(el('span', 'lencana', l.kategori));
    a.appendChild(el('h3', 'kartu-judul', l.nama));
    a.appendChild(el('p', 'kartu-teks', l.ringkas));
    a.appendChild(el('span', 'kartu-meta', 'Estimasi: ' + L.formatEstimasi(l.estimasi)));
    return a;
  }

  function isiGrid(wadah, daftar) {
    wadah.textContent = '';
    daftar.forEach(function (l) { wadah.appendChild(kartuLayanan(l)); });
  }

  function isiList(wadah, butir) {
    wadah.textContent = '';
    butir.forEach(function (t) { wadah.appendChild(el('li', null, t)); });
  }

  function beranda() {
    isiGrid(document.getElementById('layanan-populer'), L.layananUnggulan(D.LAYANAN, 3));
    var daftarKategori = document.getElementById('daftar-kategori');
    L.kategoriBeranda(D.LAYANAN, D.KATEGORI).forEach(function (k) {
      var a = el('a', 'chip', k.nama + ' (' + k.jumlah + ')');
      a.href = k.href;
      daftarKategori.appendChild(a);
    });
  }

  function daftar() {
    var grid = document.getElementById('grid-layanan');
    var kosong = document.getElementById('kosong');
    var hitung = document.getElementById('jumlah');
    var form = document.getElementById('form-cari');
    var input = document.getElementById('cari');
    var chips = document.getElementById('filter-kategori');

    var keadaan = L.keadaanDaftar(window.location.search, D.KATEGORI);
    input.value = keadaan.kata;

    function render() {
      var hasil = L.filterLayanan(D.LAYANAN, keadaan);
      isiGrid(grid, hasil);
      kosong.hidden = hasil.length !== 0;
      hitung.textContent = hasil.length + ' layanan ditemukan';
      Array.prototype.forEach.call(chips.children, function (c) {
        var aktif = (c.dataset.kategori || '') === keadaan.kategori;
        c.setAttribute('aria-pressed', aktif ? 'true' : 'false');
      });
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', L.urlDaftar(keadaan));
      }
    }

    [''].concat(D.KATEGORI).forEach(function (k) {
      var b = el('button', 'chip', k || 'Semua');
      b.type = 'button';
      b.dataset.kategori = k;
      b.addEventListener('click', function () {
        keadaan.kategori = k;
        render();
      });
      chips.appendChild(b);
    });

    input.addEventListener('input', function () {
      keadaan.kata = input.value;
      render();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    document.getElementById('atur-ulang').addEventListener('click', function () {
      keadaan.kata = '';
      keadaan.kategori = '';
      input.value = '';
      render();
      input.focus();
    });
    render();
  }

  function detail() {
    var id = L.bacaQuery(window.location.search).id;
    var l = L.cariLayanan(D.LAYANAN, id);
    var isi = document.getElementById('isi-detail');
    var tidakAda = document.getElementById('tidak-ada');
    if (!l) {
      isi.hidden = true;
      tidakAda.hidden = false;
      document.title = 'Layanan tidak ditemukan – EPTSP Sekolah';
      return;
    }
    document.title = l.nama + ' – EPTSP Sekolah';
    document.getElementById('d-kategori').textContent = l.kategori;
    document.getElementById('d-nama').textContent = l.nama;
    document.getElementById('d-ringkas').textContent = l.ringkas;
    document.getElementById('d-estimasi').textContent = L.formatEstimasi(l.estimasi);
    document.getElementById('d-deskripsi').textContent = l.deskripsi;
    isiList(document.getElementById('d-syarat'), l.syarat);
    isiList(document.getElementById('d-langkah'), l.langkah);
    isiGrid(document.getElementById('d-terkait'), L.layananTerkait(D.LAYANAN, l.id, 3));
  }

  var halaman = document.body.getAttribute('data-halaman');
  if (halaman === 'beranda') beranda();
  else if (halaman === 'daftar') daftar();
  else if (halaman === 'detail') detail();
})();
