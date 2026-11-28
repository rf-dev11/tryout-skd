'use client';
import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMe } from '@/lib/useMe';
import { rupiah } from '@/lib/config';
import PaketSection from '@/components/PaketSection';

const tgl = (s) => new Date(s).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const STATUS_INFO = {
  pending: { label: 'Menunggu verifikasi', cls: 'bg-sun text-ink' },
  approved: { label: 'Disetujui', cls: 'bg-sky text-ink' },
  rejected: { label: 'Ditolak', cls: 'bg-paper text-ink' },
};

function TambahPaketInner() {
  const me = useMe();
  const sp = useSearchParams();
  const beli = sp.get('beli') || '';
  if (!me) return null;

  const orders = me.orders || [];

  return (
    <>
      <Link href="/dashboard" className="text-sm font-medium text-flame underline-offset-4 hover:underline">Kembali ke dashboard</Link>
      <h1 className="mt-2 text-3xl font-medium tracking-tight">Beli paket</h1>
      <p className="mt-1 max-w-xl text-sm text-ink/60">
        Pilih paket yang kamu mau, bayar lewat QRIS, lalu unggah bukti pembayaran langsung di sini. Admin otomatis mendapat notifikasi dan segera mengaktifkan paketmu.
      </p>

      <div className="mt-6">
        <PaketSection
          owned={me.classes.map((c) => c.id)}
          buyer={{ name: me.profile.full_name, email: me.profile.email || '' }}
          orders={orders}
          initialPickId={beli}
        />
      </div>

      {orders.length > 0 && (
        <section className="card mt-8">
          <h2 className="text-xl font-medium">Riwayat pembelianmu</h2>
          <div className="mt-3 divide-y divide-ink/10 border-t border-ink/15">
            {orders.map((o) => {
              const st = STATUS_INFO[o.status] || STATUS_INFO.pending;
              return (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold">{o.class_title}</p>
                    <p className="text-xs text-ink/60">{rupiah(o.amount)} &middot; {tgl(o.created_at)}</p>
                    {o.admin_note && <p className="mt-1 text-xs text-ink/80">Catatan admin: {o.admin_note}</p>}
                  </div>
                  <span className={`chip ${st.cls}`}>{st.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}

export default function TambahPaket() {
  return (
    <Suspense fallback={null}>
      <TambahPaketInner />
    </Suspense>
  );
}
