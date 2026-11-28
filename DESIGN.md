# DESIGN.md: OneShoot ASN (Target & Focus)

Dial: ENERGY 3 / RHYTHM 3 / MOTION 2

## 1. Identity & Audience

- **Product:** OneShoot ASN, platform latihan dan simulasi CAT SKD CPNS Indonesia (TWK, TIU, TKP).
- **Audience:** Pelamar CPNS di Indonesia yang berlatih di ponsel saat jeda aktivitas dan di laptop untuk simulasi penuh 100 menit.
- **Visual Direction:** Terinspirasi langsung dari logo elang, papan target, anak panah, dan tipografi ASN (`public/logo.png`). Tegas, berenergi, dan berkarakter cetak-taktis: kertas krem hangat (`#FBF9F4`) berpadu Midnight Navy (`#0F1E33`), Burnt Target Orange (`#C23B0A`), dan Golden Amber (`#F7C647`). Tanpa gradient biru-ungu generik, tanpa glassmorphism, tanpa glow.

## 2. Color System (Verified WCAG AA)

- **Neutrals:**
  - `paper` (`#FBF9F4`): Latar kertas krem hangat.
  - `subtle` (`#F3EFE6`): Permukaan sekunder untuk blok catatan dan chip.
  - `ink` (`#121722`): Teks utama (`17.04:1` di atas paper).
  - `muted` (`#4A5260`): Teks sekunder (`7.48:1` di atas paper, `7.87:1` di atas white).
  - `rule` (`#DDD6C7`): Garis pemisah tipis.
  - `edge` (`#7D776B`): Batas kontrol interaktif (`>= 3.9:1` non-text contrast).
- **Brand Core & Accent (dari `public/logo.png`):**
  - `frame` (`#0F1E33`): Midnight Navy dari siluet elang pada logo (`16.75:1` teks putih di atasnya).
  - `brand` (`#C23B0A`, hover `#A33007`): Burnt Target Orange dari lingkaran target (`5.35:1` teks putih di atasnya, `5.09:1` teks brand di atas paper).
  - `gold` (`#F7C647`): Golden Amber dari huruf ASN (`10.47:1` teks navy di atas gold dan gold di atas navy).
- **Functional Status Colors (paired with text labels):**
  - `amber` (`#92400E`) / `amberSoft` (`#FEF3C7`) / `amberEdge` (`#D97706`): Ragu-ragu dan status menunggu.
  - `forest` (`#166534`) / `forestSoft` (`#DCFCE7`) / `forestEdge` (`#15803D`): Memenuhi ambang batas, jawaban tepat, dan disetujui.
  - `crimson` (`#991B1B`) / `crimsonSoft` (`#FEE2E2`) / `crimsonEdge` (`#B91C1C`): Belum memenuhi, salah, ditolak, dan timer kritis.

## 3. Typography

- **Display (`--font-display`):** `Bricolage Grotesque`, dipakai untuk `h1`, `h2`, dan angka skor besar agar berkarakter tegas dan modern.
- **Body & UI (`--font-sans`):** `Plus Jakarta Sans`, dipilih untuk keterbacaan soal panjang dan tombol kontrol di layar ponsel (`16px` input mobile agar iOS tidak auto-zoom).
- **Numeric Alignment:** `tabular-nums` (`.tnum`) untuk timer ujian, skor, dan harga.

## 4. Rhythm, Elevation & Motion

- **Rhythm (Dial 3):** Beranda memadukan split hero dengan contoh soal TIU interaktif, grid paket bertumpu kartu tegas, scorecard ambang batas 3 kolom bertingkat, pita navy `#0F1E33` dengan aksen emas `#F7C647`, dan FAQ asimetris.
- **Elevation:** Shadow offset solid `#0F1E33` (`shadow-[4px_4px_0_0_#0f1e33]`) dipakai selektif pada tombol CTA utama, kartu paket aktif, dan pratinjau CAT.
- **Motion (Dial 2):** Transisi hover tactile (`-translate-y-0.5`), animasi masuk modal/toast, dan umpan balik interaktif soal contoh, semuanya nonaktif di `prefers-reduced-motion: reduce`.
