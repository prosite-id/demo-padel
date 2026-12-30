package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func healthHandler(w http.ResponseWriter, _ *http.Request) {
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write([]byte("ok"))
}

// newMux merakit semua rute server: health check, API katalog layanan, dan
// halaman web statis pada "/", seluruhnya dengan header keamanan.
func newMux(k *Katalog) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", healthHandler)
	daftarkanLayanan(mux, k)
	// Rute /api/ tak dikenal dijawab JSON, bukan jatuh ke berkas statis.
	mux.HandleFunc("GET /api/", func(w http.ResponseWriter, _ *http.Request) {
		tulisGalat(w, http.StatusNotFound, "endpoint tidak ditemukan")
	})
	// "GET /" (bukan "/") agar metode lain ke /api/... tetap dijawab 405.
	mux.Handle("GET /", handlerWeb())
	return denganHeaderKeamanan(mux)
}

// alamatDengar menentukan alamat listen dari PORT (bawaan 8080).
func alamatDengar() string {
	if port := os.Getenv("PORT"); port != "" {
		return ":" + port
	}
	return ":8080"
}

func main() {
	katalog, err := MuatKatalog(dataLayanan)
	if err != nil {
		log.Fatal(err)
	}
	srv := &http.Server{
		Addr:              alamatDengar(),
		Handler:           newMux(katalog),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	// Matikan server dengan rapi saat menerima SIGTERM/SIGINT (orkestrator
	// kontainer mengirim SIGTERM saat rilis baru).
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGTERM, os.Interrupt)
	defer stop()

	log.Printf("EPTSP Sekolah mendengarkan di %s", srv.Addr)
	if err := jalankan(ctx, srv, jedaShutdown); err != nil {
		log.Fatal(err)
	}
}

const jedaShutdown = 10 * time.Second

// jalankan melayani srv sampai ctx selesai, lalu menutupnya dengan
// srv.Shutdown dan MENUNGGU sampai permintaan yang sedang berjalan tuntas
// (paling lama jeda). ListenAndServe mengembalikan ErrServerClosed segera
// setelah Shutdown dipanggil, jadi tanpa menunggu Shutdown kembali, proses
// akan keluar sebelum drain selesai.
func jalankan(ctx context.Context, srv *http.Server, jeda time.Duration) error {
	selesai := make(chan error, 1)
	go func() {
		<-ctx.Done()
		sd, cancel := context.WithTimeout(context.Background(), jeda)
		defer cancel()
		selesai <- srv.Shutdown(sd)
	}()

	if err := srv.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return <-selesai
}
