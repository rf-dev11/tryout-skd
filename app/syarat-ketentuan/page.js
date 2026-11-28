import Link from 'next/link';
import { WA_ADMIN } from '@/lib/config';

export const metadata = {
  title: 'Syarat dan Ketentuan - OneShoot ASN',
};

export default function SyaratKetentuan() {
  return (
    <div className="min-h-screen bg-paper px-4 py-10 sm:px-7">
      <main className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-cobalt underline-offset-4 hover:underline">Kembali ke beranda</Link>
        <h1 className="mt-3 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">Syarat dan Ketentuan</h1>
        <p className="mt-2 text-sm text-muted">Terakhir diperbarui: 28 November 2026</p>

        <div className="card mt-6 space-y-5 text-sm leading-relaxed text-ink sm:p-7">
          <section>
            <h2 className="text-base font-semibold text-ink">1. Akun Pengguna</h2>
            <p className="mt-1 text-muted">
              Peserta dapat mendaftar dan masuk menggunakan akun Google atau akun email yang dibuatkan admin. Setiap akun hanya diperuntukkan bagi satu pengguna dan tidak boleh dibagikan atau diperjualbelikan kepada pihak lain.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-ink">2. Pembelian Paket dan Aktivasi</h2>
            <p className="mt-1 text-muted">
              Pembayaran paket dilakukan lewat QRIS sesuai nominal yang tertera pada halaman paket. Setelah pembayaran, peserta wajib mengunggah bukti pembayaran yang jelas dan asli di halaman pembelian agar admin dapat memverifikasi dan mengaktifkan akses paket ke akun Anda.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-ink">3. Akses Materi dan Tryout</h2>
            <p className="mt-1 text-muted">
              Akses ke soal tryout, latihan, bacaan, dan ranking per instansi hanya terbuka untuk paket yang sudah aktif di akun Anda. Materi dan soal di dalam OneShoot ASN hanya untuk latihan pribadi, tidak boleh disalin ulang secara massal atau disebarluaskan untuk kepentingan komersial.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-ink">4. Pembatalan dan Bantuan</h2>
            <p className="mt-1 text-muted">
              Jika bukti pembayaran ditolak karena gambar kurang terbaca atau nominal belum sesuai, Anda dapat mengunggah ulang bukti bayar dari dashboard. Untuk kendala transaksi atau pertanyaan akses akun, hubungi admin.
            </p>
            {WA_ADMIN && (
              <p className="mt-2">
                <a href={`https://wa.me/${WA_ADMIN}`} target="_blank" rel="noreferrer" className="font-semibold text-cobalt underline underline-offset-4">
                  Hubungi admin lewat WhatsApp
                </a>
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
