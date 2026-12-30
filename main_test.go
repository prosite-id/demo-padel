package main

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestHealthHandler(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/health", nil)
	rec := httptest.NewRecorder()
	healthHandler(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", rec.Code)
	}
}

func TestAlamatDengar(t *testing.T) {
	t.Setenv("PORT", "")
	if got := alamatDengar(); got != ":8080" {
		t.Fatalf("bawaan: want :8080, got %s", got)
	}
	t.Setenv("PORT", "9090")
	if got := alamatDengar(); got != ":9090" {
		t.Fatalf("PORT: want :9090, got %s", got)
	}
}

// Server utuh (newMux) harus menyajikan halaman web, aset, health, dan API.
func TestMuxMenyajikanWebDanAPI(t *testing.T) {
	k, err := MuatKatalog(dataLayanan)
	if err != nil {
		t.Fatal(err)
	}
	srv := httptest.NewServer(newMux(k))
	defer srv.Close()

	kasus := []struct {
		path, tipe string
		status     int
	}{
		{"/", "text/html", 200},
		{"/layanan.html", "text/html", 200},
		{"/detail.html", "text/html", 200},
		{"/css/style.css", "text/css", 200},
		{"/js/data.js", "javascript", 200},
		{"/health", "", 200},
		{"/api/kategori", "application/json", 200},
		{"/test/layanan.test.js", "", 404},
		{"/tidak-ada.html", "", 404},
	}
	for _, c := range kasus {
		res, err := http.Get(srv.URL + c.path)
		if err != nil {
			t.Fatal(err)
		}
		res.Body.Close()
		if res.StatusCode != c.status {
			t.Errorf("%s: want %d, got %d", c.path, c.status, res.StatusCode)
		}
		if ct := res.Header.Get("Content-Type"); !strings.Contains(ct, c.tipe) {
			t.Errorf("%s: Content-Type %q tidak memuat %q", c.path, ct, c.tipe)
		}
	}

	res, err := http.Get(srv.URL + "/")
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if res.Header.Get("X-Content-Type-Options") != "nosniff" {
		t.Error("header X-Content-Type-Options tidak ada pada halaman web")
	}
}
