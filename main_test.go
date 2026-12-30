package main

import (
	"context"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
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

}

// Header keamanan harus ada di web, API, health, dan jawaban galat.
func TestHeaderKeamananSeragam(t *testing.T) {
	h := serverUji(t)
	for _, path := range []string{"/", "/css/style.css", "/health", "/api/kategori", "/api/layanan/tidak-ada", "/api/rute-asing", "/tidak-ada.html"} {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
		for _, nama := range []string{"X-Content-Type-Options", "X-Frame-Options", "Referrer-Policy", "Content-Security-Policy"} {
			if rec.Header().Get(nama) == "" {
				t.Errorf("%s: header %s tidak ada", path, nama)
			}
		}
	}
}

func TestRuteAPIAsingDijawabJSON(t *testing.T) {
	var res struct {
		Error string `json:"error"`
	}
	if code := ambil(t, serverUji(t), "/api/rute-asing", &res); code != http.StatusNotFound || res.Error == "" {
		t.Fatalf("want 404 JSON dengan error, got %d %+v", code, res)
	}
}

func TestDaftarDirektoriTidakDitampilkan(t *testing.T) {
	for _, path := range []string{"/css/", "/js/", "/css"} {
		rec := httptest.NewRecorder()
		serverUji(t).ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
		if strings.Contains(rec.Body.String(), "style.css") {
			t.Errorf("%s menampilkan daftar direktori", path)
		}
		if rec.Code == http.StatusOK {
			t.Errorf("%s: want bukan 200, got %d", path, rec.Code)
		}
	}
}

// jalankan harus menunggu permintaan yang sedang berjalan tuntas sebelum
// kembali, dan permintaan itu harus mendapat jawaban penuh.
func TestJalankanMenungguDrain(t *testing.T) {
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	addr := ln.Addr().String()
	ln.Close()

	mulai := make(chan struct{})
	lepas := make(chan struct{})
	srv := &http.Server{Addr: addr, Handler: http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		close(mulai)
		<-lepas
		_, _ = w.Write([]byte("tuntas"))
	})}

	ctx, cancel := context.WithCancel(context.Background())
	berhenti := make(chan error, 1)
	go func() { berhenti <- jalankan(ctx, srv, 5*time.Second) }()

	jawaban := make(chan string, 1)
	go func() {
		var res *http.Response
		var err error
		for i := 0; i < 100; i++ { // tunggu server siap
			if res, err = http.Get("http://" + addr + "/"); err == nil {
				break
			}
			time.Sleep(20 * time.Millisecond)
		}
		if err != nil {
			jawaban <- "galat: " + err.Error()
			return
		}
		defer res.Body.Close()
		b, _ := io.ReadAll(res.Body)
		jawaban <- string(b)
	}()

	select {
	case <-mulai:
	case <-time.After(5 * time.Second):
		t.Fatal("permintaan tidak sampai ke handler")
	}
	cancel()

	select {
	case err := <-berhenti:
		t.Fatalf("jalankan kembali (%v) sebelum permintaan berjalan tuntas", err)
	case <-time.After(300 * time.Millisecond):
	}

	close(lepas)
	select {
	case err := <-berhenti:
		if err != nil {
			t.Fatalf("jalankan: %v", err)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("jalankan tidak kembali setelah drain")
	}
	if got := <-jawaban; got != "tuntas" {
		t.Fatalf("jawaban = %q, want tuntas", got)
	}
}

func TestJalankanMelaporkanGalatListen(t *testing.T) {
	srv := &http.Server{Addr: "bukan-alamat", Handler: http.NotFoundHandler()}
	if err := jalankan(context.Background(), srv, time.Second); err == nil {
		t.Fatal("want galat listen")
	}
}
