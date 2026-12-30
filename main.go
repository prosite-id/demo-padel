package main

import (
	"log"
	"net/http"
	"os"
)

func healthHandler(w http.ResponseWriter, _ *http.Request) {
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write([]byte("ok"))
}

// newMux merakit semua rute server: health check dan API katalog layanan.
func newMux(k *Katalog) *http.ServeMux {
	mux := http.NewServeMux()
	mux.HandleFunc("/health", healthHandler)
	daftarkanLayanan(mux, k)
	return mux
}

func main() {
	katalog, err := MuatKatalog(dataLayanan)
	if err != nil {
		log.Fatal(err)
	}
	addr := ":8080"
	if port := os.Getenv("PORT"); port != "" {
		addr = ":" + port
	}
	log.Printf("EPTSP Sekolah API mendengarkan di %s", addr)
	log.Fatal(http.ListenAndServe(addr, newMux(katalog)))
}
