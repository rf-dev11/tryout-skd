'use client';
import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMe } from '@/lib/useMe';
import { rupiah } from '@/lib/config';
import PaketSection from '@/components/PaketSection';

const tgl = (s) => new Date(s).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const STATUS_INFO = {
  pending: { label: 'Menunggu verifikasi', cls: 'border-amberEdge bg-amberSoft text-amber' },
  approved: { label: 'Disetujui', cls: 'border-forestEdge bg-forestSoft text-forest' },
  rejected: { label: 'Ditolak', cls: 'border-crimsonEdge bg-crimsonSoft text-crimson' },
};

function TambahPaketInner() {
  const me = useMe();
  const sp = useSearchParams();
  const beli = sp.get('beli') || '';
  if (!me) return null;

  const orders = me.orders || [];

  return (
    <>
      <Link href="/dashboard" className="text-sm font-semibold text-brand underline-offset-4 hover:underline">Kembali ke dashboard</Link>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Beli paket belajar</h1>
      <p className="mt-1.5 max-w-xl text-sm text-muted">
        Pilih paket yang kamu mau, bayar lewat QRIS, lalu unggah bukti pembayaran langsung di sini. Admin otomatis mendapat notifikasi email dan segera mengaktifkan paketmu.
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
          <h2 className="font-display text-xl font-bold text-ink">Riwayat pembelianmu</h2>
          <div className="mt-3 divide-y divide-rule border-t border-rule">
            {orders.map((o) => {
              const st = STATUS_INFO[o.status] || STATUS_INFO.pending;
              return (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm">
                  <div>
                    <p className="font-semibold text-ink">{o.class_title}</p>
                    <p className="tnum mt-0.5 text-xs text-muted">{rupiah(o.amount)} &middot; {tgl(o.created_at)}</p>
                    {o.admin_note && <p className="mt-1 text-xs text-crimson">Catatan admin: {o.admin_note}</p>}
                  </div>
                  <span className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>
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
