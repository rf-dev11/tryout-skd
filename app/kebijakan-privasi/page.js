import Link from 'next/link';
import { WA_ADMIN } from '@/lib/config';

export const metadata = {
  title: 'Kebijakan Privasi - OneShoot ASN',
};

export default function KebijakanPrivasi() {
  return (
    <div className="min-h-screen bg-paper px-4 py-10 sm:px-7">
      <main className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-cobalt underline-offset-4 hover:underline">Kembali ke beranda</Link>
        <h1 className="mt-3 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">Kebijakan Privasi</h1>
        <p className="mt-2 text-sm text-muted">Terakhir diperbarui: 28 November 2026</p>

        <div className="card mt-6 space-y-5 text-sm leading-relaxed text-ink sm:p-7">
          <section>
            <h2 className="text-base font-semibold text-ink">1. Data yang Dikumpulkan</h2>
            <p className="mt-1 text-muted">
              Saat Anda mendaftar atau masuk dengan Google maupun email, kami menyimpan nama lengkap dan alamat email Anda. Anda juga dapat mengisi instansi tujuan dan jabatan tujuan di menu Profil untuk kebutuhan pemeringkatan.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-ink">2. Data Ujian dan Bukti Pembayaran</h2>
            <p className="mt-1 text-muted">
              Jawaban tryout, skor per kategori (TWK, TIU, TKP), dan riwayat pengerjaan disimpan agar Anda bisa membuka pembahasan kapan saja. Gambar bukti pembayaran QRIS disimpan di penyimpanan privat yang hanya diakses admin untuk proses verifikasi pesanan.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-ink">3. Tampilan di Ranking</h2>
            <p className="mt-1 text-muted">
              Nama, instansi tujuan, jabatan tujuan (jika diisi), dan nilai tryout dapat tampil pada papan ranking untuk peserta lain yang berada di paket tryout yang sama.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-ink">4. Penghapusan Akun dan Kontak</h2>
            <p className="mt-1 text-muted">
              Kami tidak menjual atau membagikan data pribadi Anda ke pihak ketiga di luar infrastruktur autentikasi dan basis data aplikasi. Jika Anda ingin memperbarui atau menghapus akun beserta riwayatnya, silakan hubungi admin.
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
