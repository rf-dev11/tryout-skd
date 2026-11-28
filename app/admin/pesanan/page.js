'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { rupiah, paketLabel } from '@/lib/config';
import { useCached, invalidateCache } from '@/lib/cache';
import { toast, confirmBox, promptBox } from '@/lib/dialog';
import { Sk } from '@/components/Skeleton';

const tgl = (s) => new Date(s).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const BADGE = {
  pending: { label: 'Menunggu', cls: 'border-amberEdge bg-amberSoft text-amber' },
  approved: { label: 'Disetujui', cls: 'border-forestEdge bg-forestSoft text-forest' },
  rejected: { label: 'Ditolak', cls: 'border-crimsonEdge bg-crimsonSoft text-crimson' },
};

export default function AdminPesanan() {
  const { data: ordersData, reload } = useCached(
    'admin:orders',
    () => api('/api/admin/orders'),
    { ttl: 45000, onError: (e) => toast(e.message, 'error') }
  );
  const orders = ordersData ?? null;
  const [filter, setFilter] = useState('pending');
  const [busyId, setBusyId] = useState('');
  const [reloading, setReloading] = useState(false);

  const load = async () => {
    setReloading(true);
    try { await reload({ silent: true }); } finally { setReloading(false); }
  };

  const proses = async (order, action) => {
    if (busyId) return;
    let adminNote = '';
    if (action === 'approve') {
      const ok = await confirmBox(
        `Setujui pembayaran ${rupiah(order.amount)} dari ${order.profiles?.full_name || '-'} dan aktifkan paket "${order.classes?.title || '-'}"?`,
        { title: 'Setujui pesanan?', okText: 'Ya, setujui & aktifkan' }
      );
      if (!ok) return;
    } else {
      const reason = await promptBox(
        `Alasan penolakan untuk ${order.profiles?.full_name || '-'} (opsional, tampil ke peserta):`,
        { title: 'Tolak pesanan?', okText: 'Tolak pesanan', placeholder: 'Contoh: Bukti transfer belum terbaca / nominal kurang' }
      );
      if (reason === null) return;
      adminNote = reason;
    }

    setBusyId(order.id);
    try {
      await api('/api/admin/orders', { method: 'PATCH', body: { id: order.id, action, admin_note: adminNote } });
      invalidateCache('admin:siswa');
      await reload({ silent: true });
      toast(action === 'approve' ? 'Pesanan disetujui dan paket diaktifkan.' : 'Pesanan ditolak.', 'success');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusyId('');
    }
  };

  const pendingCount = (orders || []).filter((o) => o.status === 'pending').length;
  const shown = (orders || []).filter((o) => (filter === 'all' ? true : o.status === filter));

  return (
    <div className="space-y-6">
      <section className="card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">Pesanan paket</h1>
            <p className="mt-1 text-sm text-muted">Cek bukti pembayaran QRIS dari peserta, lalu setujui untuk mengaktifkan paket secara otomatis.</p>
          </div>
          <button type="button" className="btn-o" disabled={reloading} onClick={() => load().catch((e) => toast(e.message, 'error'))}>{reloading ? 'Memuat…' : 'Muat ulang'}</button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            ['pending', `Menunggu (${pendingCount})`],
            ['approved', 'Disetujui'],
            ['rejected', 'Ditolak'],
            ['all', `Semua (${orders?.length ?? 0})`],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={filter === k ? 'btn' : 'btn-o'}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {orders === null && [0, 1].map((i) => <Sk key={i} className="h-44 !rounded-2xl" />)}
      {orders !== null && shown.length === 0 && (
        <p className="card text-sm text-muted">
          {filter === 'pending' ? 'Belum ada pesanan baru yang menunggu verifikasi.' : 'Belum ada data pesanan pada kategori ini.'}
        </p>
      )}

      <div className="space-y-4">
        {shown.map((o) => {
          const st = BADGE[o.status] || BADGE.pending;
          const busy = busyId === o.id;
          return (
            <article key={o.id} className="card grid gap-5 sm:grid-cols-[180px_1fr]">
              <div>
                {o.proof_signed_url ? (
                  <a href={o.proof_signed_url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-rule bg-paper">
                    <img src={o.proof_signed_url} alt="Bukti bayar" width={180} height={240} className="aspect-[3/4] w-full object-contain" />
                    <span className="block border-t border-rule py-1.5 text-center text-xs font-semibold text-brand">Buka ukuran penuh</span>
                  </a>
                ) : (
                  <div className="flex aspect-[3/4] items-center justify-center rounded-xl border border-dashed border-edge text-xs text-muted">
                    Tidak ada gambar
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl font-bold text-ink">{o.classes?.title || 'Paket'}</h2>
                      {o.classes && <span className="chip">{paketLabel(o.classes)}</span>}
                    </div>
                    <span className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>
                  </div>

                  <p className="tnum text-lg font-bold text-brand">{rupiah(o.amount)}</p>
                  <div className="space-y-0.5 text-sm text-ink">
                    <p><span className="font-medium text-muted">Pembeli:</span> {o.profiles?.full_name || '-'} ({o.profiles?.email || '-'})</p>
                    <p><span className="font-medium text-muted">Dikirim:</span> {tgl(o.created_at)}</p>
                    {o.reviewed_at && <p><span className="font-medium text-muted">Diproses:</span> {tgl(o.reviewed_at)}</p>}
                    {o.note && <p className="mt-2 rounded-xl border border-rule bg-paper px-3 py-2"><strong>Catatan pembeli:</strong> {o.note}</p>}
                    {o.admin_note && <p className="mt-2 rounded-xl border border-amberEdge bg-amberSoft px-3 py-2 text-amber"><strong>Catatan admin:</strong> {o.admin_note}</p>}
                  </div>
                </div>

                {o.status === 'pending' && (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="btn" disabled={busy} onClick={() => proses(o, 'approve')}>
                      {busy ? 'Memproses…' : 'Setujui & aktifkan'}
                    </button>
                    <button type="button" className="btn-o" disabled={busy} onClick={() => proses(o, 'reject')}>
                      Tolak
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
