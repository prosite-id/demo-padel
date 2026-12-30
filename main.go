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
// halaman web statis pada "/".
func newMux(k *Katalog) *http.ServeMux {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", healthHandler)
	daftarkanLayanan(mux, k)
	// "GET /" (bukan "/") agar metode lain ke /api/... tetap dijawab 405.
	mux.Handle("GET /", handlerWeb())
	return mux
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
	go func() {
		<-ctx.Done()
		sd, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		if err := srv.Shutdown(sd); err != nil {
			log.Printf("shutdown: %v", err)
		}
	}()

	log.Printf("EPTSP Sekolah mendengarkan di %s", srv.Addr)
	if err := srv.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
		log.Fatal(err)
	}
}
