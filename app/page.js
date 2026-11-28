import Link from 'next/link';
import AuthButton from '@/components/AuthButton';
import BrandMark from '@/components/BrandMark';
import HeroPreview from '@/components/HeroPreview';
import PaketSection from '@/components/PaketSection';
import { SKD, WA_ADMIN } from '@/lib/config';

const KEUNGGULAN = [
  { judul: 'Timer berjalan di server', isi: 'Menutup browser atau pindah perangkat tidak menghentikan hitungan menit, sama seperti komputer CAT saat hari tes.' },
  { judul: 'Deteksi subtopik yang bikin bocor', isi: 'Nilai per subtopik dihitung otomatis. Materi dengan skor di bawah 70% langsung muncul sebagai prioritas latihan.' },
  { judul: 'Kunci dan pembahasan tetap tersimpan', isi: 'Semua nilai dan pembahasan soal terbuka di Riwayat dan bisa kamu baca ulang kapan saja.' },
  { judul: 'Latihan per subtes tanpa timer', isi: 'Khusus paket latihan, kunci jawaban dan penjelasan langsung muncul begitu kamu memilih opsi.' },
  { judul: 'Ranking per instansi tujuan', isi: 'Isi instansi tujuanmu di Profil supaya skormu dibandingkan langsung dengan pelamar di instansi yang sama.' },
  { judul: 'Nyaman dikerjakan lewat ponsel', isi: 'Daftar nomor soal, tombol ragu-ragu, dan opsi jawaban dibuat pas untuk jari di layar HP.' },
];

const LANGKAH = [
  { judul: 'Masuk pakai akun Google', isi: 'Klik Lanjutkan dengan Google dan akunmu langsung jadi. Pengguna lama tetap bisa masuk pakai email dan password.' },
  { judul: 'Scan QRIS dan unggah bukti', isi: 'Pilih paket, bayar sesuai nominal yang tertera, lalu unggah foto bukti transfer langsung di halaman pembelian.' },
  { judul: 'Admin verifikasi, soal terbuka', isi: 'Email notifikasi langsung masuk ke admin begitu bukti dikirim. Setelah disetujui, seluruh tryout di paketmu aktif.' },
];

const FAQ = [
  { t: 'Apa bedanya jenis paket yang tersedia?', j: 'Paket Tryout berisi beberapa simulasi berwaktu. Latihan + Tryout menambah mode latihan santai per subtes. Paket Topik fokus pada satu subtes, misalnya TIU saja. Paket Bacaan berisi materi belajar.' },
  { t: 'Bagaimana alur daftar dan beli paketnya?', j: 'Masuk dulu memakai akun Google, atau klik Beli paket lalu masuk pakai Google. Setelah masuk, scan QRIS sesuai harga paket dan unggah bukti transfer di web.' },
  { t: 'Berapa lama paket aktif setelah unggah bukti bayar?', j: 'Begitu bukti pembayaran diunggah, admin menerima notifikasi email untuk mengecek transfer dan mengaktifkan akses paket ke akunmu.' },
  { t: 'Apakah akun lama yang dibuatkan admin masih bisa masuk?', j: 'Bisa. Masuk lewat halaman Login memakai email dan password seperti biasa.' },
  { t: 'Bagaimana kalau lupa password akun lama?', j: 'Pakai tautan Lupa password di halaman masuk untuk mengirim tautan reset ke email. Jika masuk pakai Google, kamu tidak memakai password aplikasi.' },
  { t: 'Berapa nilai ambang batas SKD yang dipakai?', j: `Ambang batas mengikuti aturan SKD: TWK ${SKD.kategori.TWK.ambang}, TIU ${SKD.kategori.TIU.ambang}, dan TKP ${SKD.kategori.TKP.ambang}. Hasil ujian langsung menandai kategori yang sudah memenuhi.` },
];

export default function Home() {
  const proporsi = [
    ['TWK', SKD.kategori.TWK, 'bg-frame text-white', 'border-frame bg-white'],
    ['TIU', SKD.kategori.TIU, 'bg-brand text-white', 'border-brand bg-white'],
    ['TKP', SKD.kategori.TKP, 'bg-gold text-frame', 'border-amberEdge bg-white'],
  ];

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-rule bg-paper/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-7">
          <BrandMark />
          <nav className="hidden items-center gap-7 text-sm font-semibold text-muted md:flex" aria-label="Menu beranda">
            <a href="#paket" className="transition hover:text-ink">Paket</a>
            <a href="#pola-ujian" className="transition hover:text-ink">Target skor</a>
            <a href="#cara-beli" className="transition hover:text-ink">Cara ikut</a>
            <a href="#tanya-jawab" className="transition hover:text-ink">Tanya jawab</a>
          </nav>
          <AuthButton />
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-8 sm:px-7 lg:grid-cols-[1.06fr_0.94fr] lg:gap-12 lg:py-16">
          <div>
            <h1 className="font-display text-[2.35rem] font-bold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">
              Rasakan tekanan <span className="text-brand">100 menit SKD</span> sebelum duduk di ruang ujian.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Kerjakan {SKD.total} soal TWK, TIU, dan TKP dengan aturan skor asli BKN. Begitu selesai, kamu langsung melihat subtopik yang menggerus skormu dan posisimu di antara pelamar instansi tujuan yang sama.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a href="#paket" className="btn !min-h-12 !px-6 !text-base">Pilih paket tryout</a>
              <Link href="/login" className="btn-o !min-h-12 !px-6 !text-base">Masuk pakai Google</Link>
            </div>

            <dl className="tnum mt-10 grid max-w-lg grid-cols-3 gap-3 border-t-2 border-frame pt-5">
              <div>
                <dt className="text-xs font-medium text-muted">Total soal</dt>
                <dd className="mt-0.5 font-display text-2xl font-bold text-ink sm:text-3xl">{SKD.total}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">Batas waktu</dt>
                <dd className="mt-0.5 font-display text-2xl font-bold text-ink sm:text-3xl">{SKD.durasi} mnt</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">Skor maks</dt>
                <dd className="mt-0.5 font-display text-2xl font-bold text-brand sm:text-3xl">{SKD.total * 5}</dd>
              </div>
            </dl>
          </div>

          <HeroPreview />
        </section>

        {/* Paket */}
        <section id="paket" className="scroll-mt-6 border-y border-rule bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-7">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <h2 className="max-w-xl font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Paket tryout, latihan subtes, dan materi bacaan
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-muted">
                Setiap paket jelas isinya sejak awal. Daftar pakai Google, bayar lewat QRIS, lalu unggah bukti bayar di akunmu.
              </p>
            </div>
            <div className="mt-9"><PaketSection /></div>
          </div>
        </section>

        {/* Target skor SKD */}
        <section id="pola-ujian" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-14 sm:px-7 sm:py-20">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Tiga subtes, satu ambang batas yang wajib lewat semua
              </h2>
              <p className="mt-2 text-sm text-muted sm:text-base">
                Satu subtes saja tertinggal di bawah batas minimum, hasil keseluruhan langsung tercatat belum memenuhi.
              </p>
            </div>
          </div>

          <div className="mt-7 flex h-12 gap-1.5 text-xs font-bold sm:text-sm">
            {proporsi.map(([k, v, barCls]) => (
              <div key={k} style={{ flex: `${v.jumlah} 1 0` }} className={`tnum flex items-center justify-between rounded-xl px-3 sm:px-4 ${barCls}`}>
                <span>{k}</span>
                <span className="hidden sm:inline">{v.jumlah} soal</span>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {proporsi.map(([k, v, , cardCls]) => (
              <div key={k} className={`rounded-2xl border-2 p-5 ${cardCls}`}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-2xl font-bold text-ink">{k}</span>
                  <span className="tnum rounded-md bg-subtle px-2.5 py-0.5 text-xs font-semibold text-ink">
                    {v.jumlah} soal
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-ink">{v.nama}</p>
                <p className="mt-2 text-sm text-muted">
                  {k === 'TKP' ? 'Setiap pilihan bernilai 1 sampai 5 poin.' : 'Benar bernilai 5 poin, salah atau kosong 0.'}
                </p>
                <div className="tnum mt-4 flex items-center justify-between border-t border-rule pt-3 text-xs">
                  <span className="text-muted">Ambang batas</span>
                  <strong className="text-sm text-ink">{v.ambang} dari {v.jumlah * 5}</strong>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Cara ikut & keunggulan: pita Midnight Navy */}
        <section id="cara-beli" className="scroll-mt-6 bg-frame py-16 text-white sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-7 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Cara ikut tryout lewat akun <span className="text-gold">Google</span>
              </h2>
              <ol className="mt-7 divide-y divide-white/15 border-y border-white/15">
                {LANGKAH.map((l, n) => (
                  <li key={l.judul} className="flex gap-4 py-4">
                    <span className="tnum flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gold text-xs font-bold text-frame">
                      0{n + 1}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-white">{l.judul}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-300">{l.isi}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <a href="#paket" className="btn mt-7 !border-gold !bg-gold !text-frame !shadow-none hover:!bg-[#fde077]">
                Pilih paket sekarang
              </a>
            </div>

            <div id="fitur" className="scroll-mt-6 lg:col-span-7">
              <h2 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Yang kamu dapat di tiap sesi latihan
              </h2>
              <div className="mt-7 grid gap-x-8 gap-y-6 border-t border-white/15 pt-7 sm:grid-cols-2">
                {KEUNGGULAN.map((f) => (
                  <div key={f.judul}>
                    <h3 className="text-base font-semibold text-gold">{f.judul}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{f.isi}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Tanya jawab */}
        <section id="tanya-jawab" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-14 sm:px-7 sm:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:gap-12">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Hal yang sering ditanyakan peserta
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Jika ada kendala saat login Google, transfer QRIS, atau akses paket, langsung hubungi admin.
              </p>
              {WA_ADMIN && (
                <a href={`https://wa.me/${WA_ADMIN}`} target="_blank" rel="noreferrer" className="btn-o mt-5">
                  Chat admin di WhatsApp
                </a>
              )}
            </div>

            <div className="space-y-3">
              {FAQ.map((x) => (
                <details key={x.t} className="group rounded-xl border border-rule bg-white open:border-frame">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 text-sm font-semibold text-ink sm:text-base [&::-webkit-details-marker]:hidden">
                    {x.t}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-rule bg-subtle text-ink transition group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-3.5 w-3.5"><path d="M12 5v14M5 12h14" /></svg>
                    </span>
                  </summary>
                  <p className="border-t border-rule px-5 py-4 text-sm leading-relaxed text-muted">{x.j}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule bg-subtle">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-7 text-sm sm:px-7">
          <BrandMark compact />
          <div className="flex flex-wrap gap-x-6 gap-y-2 font-medium text-muted">
            <Link href="/login" className="hover:text-ink">Masuk</Link>
            <Link href="/lupa-password" className="hover:text-ink">Lupa password</Link>
            <Link href="/syarat-ketentuan" className="hover:text-ink">Syarat &amp; Ketentuan</Link>
            <Link href="/kebijakan-privasi" className="hover:text-ink">Kebijakan Privasi</Link>
            {WA_ADMIN && <a href={`https://wa.me/${WA_ADMIN}`} target="_blank" rel="noreferrer" className="hover:text-ink">WhatsApp Admin</a>}
          </div>
        </div>
      </footer>
    </div>
  );
}
