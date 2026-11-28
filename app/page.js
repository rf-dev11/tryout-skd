import Link from 'next/link';
import AuthButton from '@/components/AuthButton';
import PaketSection from '@/components/PaketSection';
import { SKD, WA_ADMIN } from '@/lib/config';

const FITUR = [
  { judul: 'Timer yang jujur', isi: 'Waktu dihitung di server dan tetap berjalan walau halaman ditutup atau ponselmu mati, sama seperti ujian sungguhan.' },
  { judul: 'Analisis per topik', isi: 'Setelah selesai, kamu melihat persentase tiap topik dan tiga topik yang paling perlu dikejar.' },
  { judul: 'Pembahasan di setiap soal', isi: 'Kunci jawaban, penjelasan, dan gambar pembahasan terbuka di halaman hasil serta tersimpan di Riwayat.' },
  { judul: 'Latihan tanpa waktu', isi: 'Kerjakan per subtes dengan kunci dan pembahasan yang langsung muncul setelah kamu memilih jawaban.' },
  { judul: 'Ranking per instansi', isi: 'Bandingkan nilaimu dengan peserta lain yang mengincar instansi tujuan yang sama.' },
  { judul: 'Nyaman di ponsel', isi: 'Daftar nomor soal, tombol ragu-ragu, dan navigasi dirancang untuk layar kecil dan mudah disentuh.' },
];

const LANGKAH = [
  { judul: 'Daftar dengan akun Google', isi: 'Masuk atau daftar langsung pakai akun Google dalam satu klik. Pengguna lama tetap bisa masuk dengan email.' },
  { judul: 'Pilih paket dan bayar QRIS', isi: 'Pilih paket sesuai kebutuhan, scan QRIS, lalu unggah bukti pembayaran langsung di halaman pembelian.' },
  { judul: 'Aktivasi dan mulai tryout', isi: 'Admin menerima notifikasi email dan mengaktifkan akses paketmu. Setelah aktif, seluruh tryout dan materi terbuka.' },
];

const FAQ = [
  { t: 'Apa bedanya jenis paket?', j: 'Paket Tryout berisi beberapa tryout berwaktu. Latihan + Tryout menambahkan latihan tanpa waktu per subtes. Paket Topik hanya berisi satu subtes, misalnya TIU saja. Paket Bacaan berisi materi untuk dibaca.' },
  { t: 'Bagaimana cara mendaftar dan membayar?', j: 'Klik Masuk dan lanjutkan dengan akun Google, atau klik Beli paket lalu masuk dengan Google. Setelah itu scan QRIS dan unggah bukti pembayaran langsung di aplikasi.' },
  { t: 'Kapan paketku aktif setelah bayar?', j: 'Setelah kamu mengunggah bukti pembayaran, admin otomatis mendapat notifikasi email untuk mengecek dan mengaktifkan paket di akunmu.' },
  { t: 'Apakah akun lama masih bisa masuk?', j: 'Bisa. Pengguna lama yang memakai email dan password tetap bisa masuk lewat halaman Masuk seperti biasa.' },
  { t: 'Apakah bisa dikerjakan di ponsel?', j: 'Bisa. Tampilan ujian dan semua menu dirancang untuk layar ponsel, termasuk daftar nomor soal dan tombol ragu-ragu.' },
  { t: 'Bagaimana kalau lupa password?', j: 'Untuk akun email dan password, gunakan tautan Lupa password di halaman masuk. Jika masuk dengan Google, kamu tidak memerlukan password aplikasi.' },
  { t: 'Berapa nilai ambang batasnya?', j: `Di sini memakai TWK ${SKD.kategori.TWK.ambang}, TIU ${SKD.kategori.TIU.ambang}, dan TKP ${SKD.kategori.TKP.ambang}. Hasil tryout menandai tiap kategori yang sudah memenuhi ambang batas.` },
];

// Pratinjau lembar ujian CAT (dekoratif, memakai contoh soal riil yang dapat dihitung).
function LayarCAT() {
  const opsi = ['16 hari', '9 hari', '8 hari', '6 hari', '4 hari'];
  const nomor = Array.from({ length: 14 }, (_, i) => i + 1);
  const status = (n) => (n === 12 ? 'cur' : [3, 8].includes(n) ? 'ragu' : n < 12 ? 'jawab' : 'kosong');
  const warna = {
    jawab: 'border-frame bg-frame text-white',
    ragu: 'border-amberEdge bg-amberSoft text-amber',
    kosong: 'border-rule bg-white text-ink',
    cur: 'border-cobalt bg-white text-cobalt ring-2 ring-cobalt',
  };

  return (
    <div className="sheet overflow-hidden !p-0" aria-hidden="true">
      <div className="flex items-center justify-between gap-3 bg-frame px-5 py-3.5 text-white">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">Tryout SKD 1</p>
          <p className="text-xs text-slate-300">11 dari 110 soal terjawab</p>
        </div>
        <div className="tnum rounded-lg bg-amberSoft px-3 py-1 text-sm font-bold text-amber">01:39:42</div>
      </div>

      <div className="p-5 sm:p-6">
        <p className="text-xs font-medium text-muted">Tes Intelegensia Umum, soal 12 dari 110</p>
        <p className="mt-2 font-medium leading-relaxed text-ink">
          Tiga pekerja menyelesaikan sebuah proyek dalam 12 hari. Berapa hari yang dibutuhkan empat pekerja dengan kecepatan yang sama?
        </p>

        <div className="mt-4 space-y-2">
          {opsi.map((o, n) => {
            const active = n === 1;
            return (
              <div
                key={o}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
                  active ? 'border-frame bg-frame text-white' : 'border-rule bg-white text-ink'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                    active ? 'border-white/40 bg-white/15 text-white' : 'border-edge text-ink'
                  }`}
                >
                  {'ABCDE'[n]}
                </span>
                <span>{o}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap gap-1.5 border-t border-rule pt-4">
          {nomor.map((n) => (
            <span key={n} className={`flex h-7 w-7 items-center justify-center rounded-md border text-xs font-medium ${warna[status(n)]}`}>
              {n}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-subtle px-5 py-3 text-xs">
        <span className="font-medium text-muted">Contoh hasil selesai: <strong className="tnum text-ink">Skor 450</strong></span>
        <span className="rounded-md border border-forestEdge bg-forestSoft px-2 py-0.5 font-semibold text-forest">
          Memenuhi ambang batas
        </span>
      </div>
    </div>
  );
}

export default function Home() {
  const proporsi = [
    ['TWK', SKD.kategori.TWK, 'bg-frame text-white'],
    ['TIU', SKD.kategori.TIU, 'bg-cobalt text-white'],
    ['TKP', SKD.kategori.TKP, 'bg-subtle text-ink border border-edge'],
  ];

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-rule bg-paper/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-7">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cobalt text-xs font-bold text-white">OS</span>
            <span className="font-serif text-xl font-medium tracking-tight text-ink sm:text-2xl">OneShoot ASN</span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex" aria-label="Menu beranda">
            <a href="#paket" className="transition hover:text-ink">Paket</a>
            <a href="#pola-ujian" className="transition hover:text-ink">Pola ujian</a>
            <a href="#cara-beli" className="transition hover:text-ink">Cara bergabung</a>
            <a href="#tanya-jawab" className="transition hover:text-ink">Tanya jawab</a>
          </nav>
          <AuthButton />
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:px-7 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:py-16">
          <div>
            <h1 className="font-serif text-[2.35rem] font-medium leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.35rem]">
              Simulasi SKD CPNS yang terasa seperti hari ujian.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {SKD.total} soal dalam {SKD.durasi} menit dengan sistem penilaian resmi SKD. Setelah selesai, kamu langsung tahu topik mana yang perlu dikejar dan posisimu di ranking instansi.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a href="#paket" className="btn !min-h-12 !px-6">Pilih paket belajar</a>
              <Link href="/login" className="btn-o !min-h-12 !px-6">Masuk / Daftar Google</Link>
            </div>

            <dl className="tnum mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-rule pt-6">
              <div>
                <dt className="text-xs text-muted">Jumlah soal</dt>
                <dd className="mt-1 font-serif text-2xl font-medium text-ink sm:text-3xl">{SKD.total}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Durasi CAT</dt>
                <dd className="mt-1 font-serif text-2xl font-medium text-ink sm:text-3xl">{SKD.durasi} mnt</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Subtes</dt>
                <dd className="mt-1 font-serif text-2xl font-medium text-ink sm:text-3xl">3 bagian</dd>
              </div>
            </dl>
          </div>

          <LayarCAT />
        </section>

        {/* Paket */}
        <section id="paket" className="scroll-mt-6 border-y border-rule bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-7">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <h2 className="max-w-xl font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                Pilih paket sesuai kebutuhan belajarmu
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-muted">
                Tersedia paket tryout berwaktu, paket latihan per subtes, paket fokus satu subtes, dan paket bacaan materi.
              </p>
            </div>
            <div className="mt-9"><PaketSection /></div>
          </div>
        </section>

        {/* Pola ujian: ledger proporsional */}
        <section id="pola-ujian" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-14 sm:px-7 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">Struktur penilaian yang kamu hadapi</h2>
            <p className="mt-2 text-sm text-muted sm:text-base">
              Pembagian soal dan ambang batas mengikuti standar SKD CPNS.
            </p>
          </div>

          <div className="mt-7 flex h-12 gap-1.5 text-xs font-semibold sm:text-sm">
            {proporsi.map(([k, v, cls]) => (
              <div key={k} style={{ flex: `${v.jumlah} 1 0` }} className={`tnum flex items-center justify-between rounded-xl px-3 sm:px-4 ${cls}`}>
                <span>{k}</span>
                <span className="hidden sm:inline">{v.jumlah} soal</span>
              </div>
            ))}
          </div>

          <div className="mt-5 divide-y divide-rule overflow-hidden rounded-2xl border border-rule bg-white">
            {Object.entries(SKD.kategori).map(([k, v]) => (
              <div key={k} className="grid gap-2 p-5 sm:grid-cols-[1.2fr_1fr_auto] sm:items-center sm:gap-6">
                <div>
                  <p className="font-semibold text-ink">{k}, {v.nama}</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {k === 'TKP' ? 'Setiap pilihan jawaban bernilai 1 sampai 5 poin.' : 'Jawaban benar bernilai 5 poin, salah atau kosong bernilai 0.'}
                  </p>
                </div>
                <p className="tnum text-sm text-muted">{v.jumlah} soal · Maksimal {v.jumlah * 5} poin</p>
                <span className="tnum self-start rounded-md border border-rule bg-subtle px-3 py-1 text-xs font-semibold text-ink sm:self-center">
                  Ambang batas {v.ambang}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Alur & Keunggulan: pita gelap kontras tinggi */}
        <section id="cara-beli" className="scroll-mt-6 bg-frame py-16 text-white sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-7 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-serif text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
                Dari akun Google sampai siap mengerjakan
              </h2>
              <ol className="mt-7 divide-y divide-white/15 border-y border-white/15">
                {LANGKAH.map((l, n) => (
                  <li key={l.judul} className="flex gap-4 py-4">
                    <span className="tnum pt-0.5 text-sm font-semibold text-amberSoft">0{n + 1}</span>
                    <div>
                      <h3 className="text-base font-semibold">{l.judul}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-300">{l.isi}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <a href="#paket" className="btn mt-7 !border-white !bg-white !text-ink hover:!bg-paper">
                Lihat paket kelas
              </a>
            </div>

            <div id="fitur" className="scroll-mt-6 lg:col-span-7">
              <h2 className="font-serif text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
                Dirancang untuk belajar serius, bukan sekadar kumpulan soal
              </h2>
              <div className="mt-7 grid gap-x-8 gap-y-6 border-t border-white/15 pt-7 sm:grid-cols-2">
                {FITUR.map((f) => (
                  <div key={f.judul}>
                    <h3 className="text-base font-semibold text-white">{f.judul}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{f.isi}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Tanya jawab: 2 kolom asimetris */}
        <section id="tanya-jawab" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-14 sm:px-7 sm:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-12">
            <div>
              <h2 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                Pertanyaan yang sering muncul
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Masih ada hal yang belum jelas soal pendaftaran Google, pembayaran QRIS, atau cara pengerjaan tryout?
              </p>
              {WA_ADMIN && (
                <a href={`https://wa.me/${WA_ADMIN}`} target="_blank" rel="noreferrer" className="btn-o mt-5">
                  Tanya admin via WhatsApp
                </a>
              )}
            </div>

            <div className="space-y-3">
              {FAQ.map((x) => (
                <details key={x.t} className="group rounded-xl border border-rule bg-white open:border-edge">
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
          <span className="font-serif text-lg font-medium text-ink">OneShoot ASN</span>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-muted">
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
