# DESIGN.md: OneShoot ASN (Editorial Kertas Ujian)

Dial: ENERGY 2 / RHYTHM 3 / MOTION 1

## 1. Identity & Audience

- **Product:** OneShoot ASN, platform latihan dan simulasi tryout SKD CPNS Indonesia (TWK, TIU, TKP).
- **Audience:** Peserta seleksi CPNS di Indonesia yang mayoritas belajar lewat ponsel dan sebagian lewat laptop.
- **Visual Direction:** Editorial Kertas Ujian. Terinspirasi lembar ujian cetak dan buku catatan belajar serius: latar kertas krem hangat, garis batas tipis terstruktur, tipografi serif editorial berwibawa untuk judul, dan sans-serif bersih untuk teks soal. Tanpa gradient biru-ungu, tanpa glassmorphism, tanpa glow.

## 2. Color System (Verified WCAG AA)

- **Neutrals:**
  - `paper` (`#FAF8F3`): Latar utama halaman, hangat dan tidak menyilaukan mata saat ujian 100 menit.
  - `white` (`#FFFFFF`): Permukaan kartu, lembar soal, dan formulir.
  - `subtle` (`#F2EFE7`): Latar blok sekunder, header tabel, dan chip netral.
  - `ink` (`#17191C`): Teks utama (`> 15:1` di atas paper/white).
  - `muted` (`#52565E`): Teks keterangan sekunder (`> 6.8:1` di atas paper/white).
  - `rule` (`#DCD7CC`): Garis pembatas struktural tipis (`1px`).
  - `edge` (`#858075`): Garis tepi kontrol interaktif (`>= 3.7:1` non-text contrast).
  - `frame` (`#172033`): Navy gelap arsip untuk sidebar, header ujian, dan blok kontras tinggi.
- **Primary Accent (1 deliberate accent):**
  - `cobalt` (`#1E40AF`, hover `#1E3A8A`): Biru tinta arsip untuk CTA utama dan tautan penting (`8.22:1` di atas paper, `8.72:1` teks putih di atasnya).
- **Functional Status Colors (paired with labels/icons, never color-only):**
  - `amber` (`#92400E`) / `amberSoft` (`#FEF3C7`) / `amberEdge` (`#D97706`): Ragu-ragu dan status menunggu verifikasi (`6.37:1`).
  - `forest` (`#166534`) / `forestSoft` (`#DCFCE7`) / `forestEdge` (`#15803D`): Memenuhi ambang batas, tepat, dan disetujui (`6.49:1`).
  - `crimson` (`#991B1B`) / `crimsonSoft` (`#FEE2E2`) / `crimsonEdge` (`#B91C1C`): Belum memenuhi, salah, ditolak, dan peringatan waktu kritis (`6.80:1`).

## 3. Typography

- **Display Serif (`--font-serif`):** `Lora`, digunakan untuk heading utama (`h1`, `h2`) dan identitas editorial `OneShoot ASN`.
- **UI & Exam Sans (`--font-sans`):** `Plus Jakarta Sans`, dipilih untuk keterbacaan optimal teks soal panjang dan antarmuka ponsel (`text-base` 16px pada input mobile agar iOS tidak auto-zoom).
- **Numeric Alignment:** `tabular-nums` untuk timer ujian, skor, dan nominal harga.

## 4. Rhythm, Elevation & Motion

- **Rhythm (Dial 3):** Beranda memadukan split hero asimetris, grid paket, tabel proporsi SKD horizontal, pita gelap terpadu untuk alur & fitur, dan FAQ dua kolom.
- **Elevation:** Permukaan aplikasi rata dengan garis `1px solid` (`border-rule`). Shadow halus (`0 16px 36px -18px rgba(23,32,51,0.2)`) hanya untuk elemen fokus utama (lembar pratinjau CAT, panel checkout, dan modal).
- **Motion (Dial 1):** Terbatas pada transisi hover/active, rotasi penanda FAQ, dan animasi singkat toast/modal yang berhenti total di `prefers-reduced-motion: reduce`.
