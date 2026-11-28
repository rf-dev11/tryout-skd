# DESIGN.md: OneShoot ASN

Dial: ENERGY 2 / RHYTHM 2 / MOTION 1

## 1. Identity & Audience

- **Product:** OneShoot ASN, web latihan dan tryout SKD CPNS Indonesia (TWK, TIU, TKP).
- **Audience:** Peserta seleksi CPNS di Indonesia, mayoritas mengakses dari ponsel dan sebagian dari laptop.
- **Visual Direction:** Tactile neo-editorial paper. Terasa seperti lembar ujian dan kartu belajar fisik di atas meja, bukan antarmuka SaaS generik bergradasi.

## 2. Color System

- **Neutrals:**
  - `paper` (`#F8F7F4`): Latar utama halaman, hangat seperti kertas ujian.
  - `white` (`#FFFFFF`): Permukaan kartu utama, input, dan opsi jawaban.
  - `ink` (`#1C1C1C`): Teks utama dan garis tepi (`1px solid #1C1C1C`) yang memberi struktur tegas.
  - `frame` (`#2E2E2E`): Sidebar aplikasi, header layar ujian, dan panel pengumuman/pembayaran agar kontras terhadap area kerja.
- **Core Surface Tones (untuk membedakan jenis paket, kategori subtes, dan kartu ringkasan):**
  - `sun` (`#FFDB6E`): Penanda ragu-ragu, peringatan, dan kartu paket pertama.
  - `lilac` (`#D8C0FF`): Penanda TIU / variasi kartu kedua.
  - `sky` (`#B6E3FF`): Penanda latihan tanpa waktu / sukses / kartu ketiga.
- **Accent:**
  - `flame` (`#CC3812`, hover `#B02E0C`): Aksen tunggal untuk CTA utama dan penanda aktif, dikalibrasi agar teks putih di atasnya (5.07:1) maupun teks `flame` di atas `paper` (4.73:1) memenuhi WCAG AA. Jangan dipakai berlebihan di setiap elemen.

## 3. Typography

- **Primary Sans:** `Outfit` (`--font-sans`), dipilih karena bentuk geometrisnya bersih dan tetap jelas untuk teks soal panjang di layar sempit.
- **Monospace:** `font-mono` hanya untuk timer ujian (`01:39:42`) dan penanda posisi angka supaya lebar digit stabil.
- **Mobile Input Rule:** Ukuran font input minimal `16px` (`text-base` di mobile) agar browser iOS tidak melakukan zoom otomatis saat mengetik.

## 4. Layout, Elevation & Motion

- **Borders & Shadow:** Komponen utama memakai `1px solid #1C1C1C`. Shadow offset keras (`shadow-[4px_4px_0_0_#1C1C1C]` / `6px`) dipakai selektif pada elemen fokus di beranda (kartu paket dan pratinjau layar CAT), bukan di setiap kotak. Tanpa blur/glassmorphism dan tanpa glow.
- **Radius:** Kartu `rounded-3xl`, kontrol/tombol `rounded-xl` atau `rounded-2xl`, chip/badge `rounded-lg` atau `rounded-md`. Hindari membuat semua elemen serba pill.
- **Motion (Dial 1):** Terbatas pada transisi hover/active, rotasi kecil penanda buka FAQ, dan animasi singkat kemunculan toast/modal (`toast-in`, `fade-in`, `pop-in`). Semua animasi harus berhenti saat `prefers-reduced-motion: reduce`.
