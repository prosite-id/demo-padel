package main

import (
	"embed"
	"io/fs"
	"net/http"
	"strings"
)

// Aset web statis ditanam ke biner supaya satu berkas cukup untuk deployment.
// Berkas uji (web/test) sengaja tidak ikut.
//
//go:embed web/*.html web/css web/js
var asetWeb embed.FS

// handlerWeb menyajikan halaman statis dari web/ pada "/" dengan cache dasar.
// Halaman HTML selalu divalidasi ulang; CSS/JS boleh disimpan sebentar.
// Daftar direktori (mis. /css/) tidak ditampilkan.
func handlerWeb() http.Handler {
	sub, err := fs.Sub(asetWeb, "web")
	if err != nil {
		panic(err) // tidak mungkin: "web" selalu ada pada embed di atas
	}
	files := http.FileServer(http.FS(sub))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" && strings.HasSuffix(r.URL.Path, "/") {
			http.NotFound(w, r)
			return
		}
		if strings.HasPrefix(r.URL.Path, "/css/") || strings.HasPrefix(r.URL.Path, "/js/") {
			w.Header().Set("Cache-Control", "public, max-age=3600")
		} else {
			w.Header().Set("Cache-Control", "no-cache")
		}
		files.ServeHTTP(w, r)
	})
}

// denganHeaderKeamanan memasang header keamanan pada semua jawaban (web, API,
// dan health). Halaman hanya memuat CSS/JS dari asal sendiri, tanpa skrip atau
// gaya sebaris, sehingga CSP bisa ketat.
func denganHeaderKeamanan(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("X-Frame-Options", "DENY")
		h.Set("Referrer-Policy", "strict-origin-when-cross-origin")
		h.Set("Content-Security-Policy", "default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'")
		next.ServeHTTP(w, r)
	})
}
