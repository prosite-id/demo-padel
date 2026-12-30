package main

import (
	_ "embed"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
)

// Data katalog layanan disimpan sebagai JSON yang ditanam ke biner.
// Isinya CONTOH dari docs/usulan-fitur-eptsp-sekolah.md dan belum dikonfirmasi klien.
//
//go:embed data/layanan.json
var dataLayanan []byte

type Estimasi struct {
	Min int `json:"min"`
	Max int `json:"max"`
}

type Layanan struct {
	ID        string   `json:"id"`
	Nama      string   `json:"nama"`
	Kategori  string   `json:"kategori"`
	Ringkas   string   `json:"ringkas"`
	Deskripsi string   `json:"deskripsi"`
	Syarat    []string `json:"syarat"`
	Langkah   []string `json:"langkah"`
	Estimasi  Estimasi `json:"estimasi"`
	Unggulan  bool     `json:"unggulan"`
}

// RingkasanLayanan adalah bentuk layanan di daftar (tanpa syarat dan langkah).
type RingkasanLayanan struct {
	ID       string   `json:"id"`
	Nama     string   `json:"nama"`
	Kategori string   `json:"kategori"`
	Ringkas  string   `json:"ringkas"`
	Estimasi Estimasi `json:"estimasi"`
	Unggulan bool     `json:"unggulan"`
}

type Persyaratan struct {
	ID     string   `json:"id"`
	Nama   string   `json:"nama"`
	Syarat []string `json:"syarat"`
}

// Katalog menyimpan layanan di memori; urutan sesuai berkas data.
type Katalog struct {
	kategori []string
	layanan  []Layanan
	indeks   map[string]int
}

func MuatKatalog(data []byte) (*Katalog, error) {
	var isi struct {
		Kategori []string  `json:"kategori"`
		Layanan  []Layanan `json:"layanan"`
	}
	if err := json.Unmarshal(data, &isi); err != nil {
		return nil, fmt.Errorf("data layanan tidak valid: %w", err)
	}
	k := &Katalog{kategori: isi.Kategori, layanan: isi.Layanan, indeks: map[string]int{}}
	dikenal := map[string]bool{}
	for _, nama := range isi.Kategori {
		dikenal[nama] = true
	}
	for i, l := range isi.Layanan {
		if l.ID == "" {
			return nil, fmt.Errorf("layanan ke-%d tidak punya id", i)
		}
		if _, ada := k.indeks[l.ID]; ada {
			return nil, fmt.Errorf("id layanan ganda: %q", l.ID)
		}
		if !dikenal[l.Kategori] {
			return nil, fmt.Errorf("layanan %q memakai kategori tak dikenal %q", l.ID, l.Kategori)
		}
		k.indeks[l.ID] = i
	}
	return k, nil
}

func (k *Katalog) Kategori() []string {
	return append([]string{}, k.kategori...)
}

// Daftar menyaring berdasarkan kategori persis dan kata kunci (nama, ringkas,
// kategori). Kata kunci dipecah per kata: semua kata harus ada, urutan bebas.
func (k *Katalog) Daftar(kata, kategori string) []RingkasanLayanan {
	kunci := strings.Fields(strings.ToLower(kata))
	hasil := []RingkasanLayanan{}
	for _, l := range k.layanan {
		if kategori != "" && l.Kategori != kategori {
			continue
		}
		teks := strings.ToLower(l.Nama + " " + l.Ringkas + " " + l.Kategori)
		cocok := true
		for _, kk := range kunci {
			if !strings.Contains(teks, kk) {
				cocok = false
				break
			}
		}
		if cocok {
			hasil = append(hasil, RingkasanLayanan{l.ID, l.Nama, l.Kategori, l.Ringkas, l.Estimasi, l.Unggulan})
		}
	}
	return hasil
}

func (k *Katalog) Cari(id string) (Layanan, bool) {
	i, ada := k.indeks[id]
	if !ada {
		return Layanan{}, false
	}
	return k.layanan[i], true
}

func tulisJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func tulisGalat(w http.ResponseWriter, status int, pesan string) {
	tulisJSON(w, status, map[string]string{"error": pesan})
}

// daftarkanLayanan memasang endpoint baca-saja katalog layanan pada mux:
//
//	GET /api/kategori
//	GET /api/layanan?q=…&kategori=…
//	GET /api/layanan/{id}
//	GET /api/layanan/{id}/persyaratan
func daftarkanLayanan(mux *http.ServeMux, k *Katalog) {
	mux.HandleFunc("GET /api/kategori", func(w http.ResponseWriter, _ *http.Request) {
		tulisJSON(w, http.StatusOK, map[string]any{"kategori": k.Kategori()})
	})
	mux.HandleFunc("GET /api/layanan", func(w http.ResponseWriter, r *http.Request) {
		q := r.URL.Query()
		kategori := q.Get("kategori")
		if kategori != "" && !contains(k.kategori, kategori) {
			tulisGalat(w, http.StatusBadRequest, "kategori tidak dikenal")
			return
		}
		daftar := k.Daftar(q.Get("q"), kategori)
		tulisJSON(w, http.StatusOK, map[string]any{"layanan": daftar, "jumlah": len(daftar)})
	})
	mux.HandleFunc("GET /api/layanan/{id}", func(w http.ResponseWriter, r *http.Request) {
		l, ada := k.Cari(r.PathValue("id"))
		if !ada {
			tulisGalat(w, http.StatusNotFound, "layanan tidak ditemukan")
			return
		}
		tulisJSON(w, http.StatusOK, l)
	})
	mux.HandleFunc("GET /api/layanan/{id}/persyaratan", func(w http.ResponseWriter, r *http.Request) {
		l, ada := k.Cari(r.PathValue("id"))
		if !ada {
			tulisGalat(w, http.StatusNotFound, "layanan tidak ditemukan")
			return
		}
		tulisJSON(w, http.StatusOK, Persyaratan{ID: l.ID, Nama: l.Nama, Syarat: l.Syarat})
	})
}

func contains(daftar []string, s string) bool {
	for _, d := range daftar {
		if d == s {
			return true
		}
	}
	return false
}
