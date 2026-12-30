// Logika murni katalog layanan (tanpa DOM) agar mudah diuji.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EptspLayanan = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  function normalisasi(teks) {
    return String(teks == null ? '' : teks).toLowerCase().trim();
  }

  // Menyaring berdasarkan kata kunci (nama, ringkasan, kategori) dan kategori persis.
  // Kata kunci dipecah per kata: semua kata harus ada, urutannya bebas.
  function filterLayanan(daftar, opsi) {
    var kata = normalisasi(opsi && opsi.kata).split(/\s+/).filter(Boolean);
    var kategori = opsi && opsi.kategori ? opsi.kategori : '';
    return daftar.filter(function (l) {
      if (kategori && l.kategori !== kategori) return false;
      var teks = normalisasi(l.nama + ' ' + l.ringkas + ' ' + l.kategori);
      return kata.every(function (k) { return teks.indexOf(k) !== -1; });
    });
  }

  // Keadaan awal halaman Daftar dari query string; kategori yang tidak dikenal diabaikan.
  function keadaanDaftar(search, kategori) {
    var q = bacaQuery(search);
    return {
      kata: q.q || '',
      kategori: kategori.indexOf(q.kategori) !== -1 ? q.kategori : ''
    };
  }

  // Alamat halaman Daftar untuk keadaan tertentu, agar hasil pencarian bisa dibagikan.
  function urlDaftar(keadaan) {
    return 'layanan.html' + buatQuery({ q: keadaan.kata, kategori: keadaan.kategori });
  }

  function cariLayanan(daftar, id) {
    for (var i = 0; i < daftar.length; i++) {
      if (daftar[i].id === id) return daftar[i];
    }
    return null;
  }

  // Layanan sekategori lebih dulu, lalu dilengkapi layanan lain sampai `jumlah`.
  function layananTerkait(daftar, id, jumlah) {
    var asal = cariLayanan(daftar, id);
    var lain = daftar.filter(function (l) { return l.id !== id; });
    if (!asal) return lain.slice(0, jumlah);
    var sama = lain.filter(function (l) { return l.kategori === asal.kategori; });
    var beda = lain.filter(function (l) { return l.kategori !== asal.kategori; });
    return sama.concat(beda).slice(0, jumlah);
  }

  // Bahan tampilan halaman Detail dari query string (?id=…): layanan, judul tab,
  // tautan kategori, dan layanan lain. Id kosong atau tak dikenal -> ditemukan: false.
  function tampilanDetail(daftar, search) {
    var l = cariLayanan(daftar, bacaQuery(search).id);
    if (!l) {
      return { ditemukan: false, layanan: null, judul: 'Layanan tidak ditemukan – EPTSP Sekolah', urlKategori: '', terkait: [] };
    }
    return {
      ditemukan: true,
      layanan: l,
      judul: l.nama + ' – EPTSP Sekolah',
      urlKategori: urlDaftar({ kategori: l.kategori }),
      terkait: layananTerkait(daftar, l.id, 3)
    };
  }

  // Layanan bertanda `unggulan` lebih dulu, lalu dilengkapi layanan lain sampai `jumlah`.
  function layananUnggulan(daftar, jumlah) {
    var unggulan = daftar.filter(function (l) { return l.unggulan; });
    var lain = daftar.filter(function (l) { return !l.unggulan; });
    return unggulan.concat(lain).slice(0, jumlah);
  }

  // Kategori untuk Beranda: nama, jumlah layanan, dan tautan ke daftar yang tersaring.
  // Kategori tanpa layanan dilewati agar tidak mengarah ke daftar kosong.
  function kategoriBeranda(daftar, kategori) {
    return kategori
      .map(function (k) {
        return {
          nama: k,
          jumlah: daftar.filter(function (l) { return l.kategori === k; }).length,
          href: urlDaftar({ kategori: k })
        };
      })
      .filter(function (k) { return k.jumlah > 0; });
  }

  function formatEstimasi(est) {
    if (!est) return 'Belum ditentukan';
    if (est.max === 0) return 'Hari yang sama';
    if (est.min === est.max) return est.max + ' hari kerja';
    if (est.min === 0) return 'Maksimal ' + est.max + ' hari kerja';
    return est.min + '–' + est.max + ' hari kerja';
  }

  // Membaca parameter dari query string, mis. "?q=izin&kategori=Surat".
  function bacaQuery(search) {
    var hasil = {};
    String(search || '').replace(/^\?/, '').split('&').forEach(function (pasang) {
      if (!pasang) return;
      var i = pasang.indexOf('=');
      var k = i === -1 ? pasang : pasang.slice(0, i);
      var v = i === -1 ? '' : pasang.slice(i + 1);
      try {
        hasil[decodeURIComponent(k.replace(/\+/g, ' '))] = decodeURIComponent(v.replace(/\+/g, ' '));
      } catch (e) {
        // parameter rusak diabaikan
      }
    });
    return hasil;
  }

  function buatQuery(params) {
    var bagian = [];
    Object.keys(params).forEach(function (k) {
      if (params[k]) bagian.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
    });
    return bagian.length ? '?' + bagian.join('&') : '';
  }

  function urlDetail(id) {
    return 'detail.html' + buatQuery({ id: id });
  }

  return {
    filterLayanan: filterLayanan,
    keadaanDaftar: keadaanDaftar,
    urlDaftar: urlDaftar,
    cariLayanan: cariLayanan,
    layananTerkait: layananTerkait,
    tampilanDetail: tampilanDetail,
    layananUnggulan: layananUnggulan,
    kategoriBeranda: kategoriBeranda,
    formatEstimasi: formatEstimasi,
    bacaQuery: bacaQuery,
    buatQuery: buatQuery,
    urlDetail: urlDetail
  };
});
