package main

import (
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"
)

var refRe = regexp.MustCompile(`(?:href|src)="([^"#]+)"`)

// Setiap halaman web harus ada, dan semua tautan/aset lokalnya harus menunjuk
// ke berkas yang ada di web/.
func TestHalamanWebTerhubung(t *testing.T) {
	halaman := []string{"index.html", "layanan.html", "detail.html"}
	for _, h := range halaman {
		isi, err := os.ReadFile(filepath.Join("web", h))
		if err != nil {
			t.Fatalf("halaman %s tidak ada: %v", h, err)
		}
		for _, m := range refRe.FindAllStringSubmatch(string(isi), -1) {
			ref := m[1]
			if strings.Contains(ref, "://") {
				continue
			}
			if _, err := os.Stat(filepath.Join("web", ref)); err != nil {
				t.Errorf("%s merujuk %q yang tidak ada", h, ref)
			}
		}
	}
}
