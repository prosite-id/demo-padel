package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"reflect"
	"testing"
)

func serverUji(t *testing.T) http.Handler {
	t.Helper()
	k, err := MuatKatalog(dataLayanan)
	if err != nil {
		t.Fatalf("data layanan bawaan tidak valid: %v", err)
	}
	return newMux(k)
}

func ambil(t *testing.T, h http.Handler, url string, tujuan any) int {
	t.Helper()
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, url, nil))
	if tujuan != nil {
		if err := json.Unmarshal(rec.Body.Bytes(), tujuan); err != nil {
			t.Fatalf("%s: JSON tidak valid: %v (%s)", url, err, rec.Body.String())
		}
	}
	return rec.Code
}

func TestHealthTetapAda(t *testing.T) {
	if code := ambil(t, serverUji(t), "/health", nil); code != http.StatusOK {
		t.Fatalf("expected 200, got %d", code)
	}
}

func TestDaftarLayanan(t *testing.T) {
	var res struct {
		Layanan []RingkasanLayanan `json:"layanan"`
		Jumlah  int                `json:"jumlah"`
	}
	if code := ambil(t, serverUji(t), "/api/layanan", &res); code != http.StatusOK {
		t.Fatalf("expected 200, got %d", code)
	}
	if res.Jumlah != 6 || len(res.Layanan) != 6 {
		t.Fatalf("expected 6 layanan, got jumlah=%d len=%d", res.Jumlah, len(res.Layanan))
	}
	if res.Layanan[0].ID != "surat-keterangan-siswa-aktif" {
		t.Errorf("urutan data tidak dipertahankan: %s", res.Layanan[0].ID)
	}
}

func TestDaftarLayananFilter(t *testing.T) {
	h := serverUji(t)
	kasus := []struct {
		url string
		ids []string
	}{
		{"/api/layanan?kategori=Surat", []string{"surat-keterangan-siswa-aktif", "surat-pindah-mutasi-siswa"}},
		{"/api/layanan?q=IJAZAH", []string{"legalisir-ijazah-rapor"}},
		{"/api/layanan?q=siswa+surat", []string{"surat-keterangan-siswa-aktif", "surat-pindah-mutasi-siswa"}},
		{"/api/layanan?q=surat&kategori=Perizinan", []string{}},
		{"/api/layanan?q=tidakada", []string{}},
	}
	for _, c := range kasus {
		var res struct {
			Layanan []RingkasanLayanan `json:"layanan"`
		}
		if code := ambil(t, h, c.url, &res); code != http.StatusOK {
			t.Fatalf("%s: expected 200, got %d", c.url, code)
		}
		ids := []string{}
		for _, l := range res.Layanan {
			ids = append(ids, l.ID)
		}
		if !reflect.DeepEqual(ids, c.ids) {
			t.Errorf("%s: expected %v, got %v", c.url, c.ids, ids)
		}
	}
}

func TestDaftarKategoriTakDikenal(t *testing.T) {
	var res map[string]string
	if code := ambil(t, serverUji(t), "/api/layanan?kategori=Bogus", &res); code != http.StatusBadRequest {
		t.Fatalf("expected 400, got %d", code)
	}
	if res["error"] == "" {
		t.Error("pesan error kosong")
	}
}

func TestDetailLayanan(t *testing.T) {
	var l Layanan
	if code := ambil(t, serverUji(t), "/api/layanan/pengajuan-izin", &l); code != http.StatusOK {
		t.Fatalf("expected 200, got %d", code)
	}
	if l.Nama != "Pengajuan Izin" || l.Kategori != "Perizinan" || l.Deskripsi == "" {
		t.Errorf("detail tidak lengkap: %+v", l)
	}
	if len(l.Syarat) != 3 || len(l.Langkah) != 3 {
		t.Errorf("syarat/langkah tidak lengkap: %+v", l)
	}
	if l.Estimasi != (Estimasi{Min: 0, Max: 1}) || !l.Unggulan {
		t.Errorf("estimasi/unggulan salah: %+v", l)
	}
}

func TestPersyaratanLayanan(t *testing.T) {
	var p Persyaratan
	if code := ambil(t, serverUji(t), "/api/layanan/surat-pindah-mutasi-siswa/persyaratan", &p); code != http.StatusOK {
		t.Fatalf("expected 200, got %d", code)
	}
	if p.ID != "surat-pindah-mutasi-siswa" || len(p.Syarat) != 4 {
		t.Errorf("persyaratan salah: %+v", p)
	}
}

func TestLayananTidakDitemukan(t *testing.T) {
	h := serverUji(t)
	for _, url := range []string{"/api/layanan/tidak-ada", "/api/layanan/tidak-ada/persyaratan"} {
		var res map[string]string
		if code := ambil(t, h, url, &res); code != http.StatusNotFound {
			t.Errorf("%s: expected 404, got %d", url, code)
		}
		if res["error"] == "" {
			t.Errorf("%s: pesan error kosong", url)
		}
	}
}

func TestDaftarKategori(t *testing.T) {
	var res struct {
		Kategori []string `json:"kategori"`
	}
	if code := ambil(t, serverUji(t), "/api/kategori", &res); code != http.StatusOK {
		t.Fatalf("expected 200, got %d", code)
	}
	if len(res.Kategori) != 4 || res.Kategori[0] != "Surat" {
		t.Errorf("kategori salah: %v", res.Kategori)
	}
}

func TestMetodSelainGETDitolak(t *testing.T) {
	rec := httptest.NewRecorder()
	serverUji(t).ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/layanan", nil))
	if rec.Code != http.StatusMethodNotAllowed {
		t.Fatalf("expected 405, got %d", rec.Code)
	}
}

func TestMuatKatalogMenolakDataRusak(t *testing.T) {
	kasus := map[string]string{
		"bukan json":     `{`,
		"id kosong":      `{"kategori":["A"],"layanan":[{"nama":"x","kategori":"A"}]}`,
		"id ganda":       `{"kategori":["A"],"layanan":[{"id":"a","kategori":"A"},{"id":"a","kategori":"A"}]}`,
		"kategori asing": `{"kategori":["A"],"layanan":[{"id":"a","kategori":"B"}]}`,
	}
	for nama, data := range kasus {
		if _, err := MuatKatalog([]byte(data)); err == nil {
			t.Errorf("%s: expected error", nama)
		}
	}
}
