'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { rupiah, paketLabel } from '@/lib/config';
import { toast, confirmBox, promptBox } from '@/lib/dialog';
import { Sk } from '@/components/Skeleton';

const tgl = (s) => new Date(s).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const BADGE = {
  pending: { label: 'Menunggu', cls: 'bg-sun text-ink' },
  approved: { label: 'Disetujui', cls: 'bg-sky text-ink' },
  rejected: { label: 'Ditolak', cls: 'bg-paper text-ink' },
};

export default function AdminPesanan() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('pending');
  const [busyId, setBusyId] = useState('');

  const load = async () => setOrders(await api('/api/admin/orders'));
  useEffect(() => { load().catch((e) => toast(e.message, 'error')); }, []);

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
      await load();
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
            <h2 className="text-xl font-medium">Pesanan paket</h2>
            <p className="mt-1 text-sm text-ink/75">Cek bukti pembayaran QRIS dari peserta, lalu setujui untuk mengaktifkan paket secara otomatis.</p>
          </div>
          <button className="btn-o" onClick={() => load().catch((e) => toast(e.message, 'error'))}>Muat ulang</button>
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
              onClick={() => setFilter(k)}
              className={`rounded-full border border-ink px-4 py-1.5 text-sm font-medium ${filter === k ? 'bg-ink text-white' : 'bg-white hover:bg-ink/5'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {orders === null && [0, 1].map((i) => <Sk key={i} className="h-44 !rounded-3xl" />)}
      {orders !== null && shown.length === 0 && (
        <p className="card text-sm text-ink/75">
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
                  <a href={o.proof_signed_url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-2xl border border-ink bg-paper">
                    <img src={o.proof_signed_url} alt="Bukti bayar" width={180} height={240} className="aspect-[3/4] w-full object-contain" />
                    <span className="block border-t border-ink/15 py-1.5 text-center text-xs font-medium text-flame">Buka ukuran penuh</span>
                  </a>
                ) : (
                  <div className="flex aspect-[3/4] items-center justify-center rounded-2xl border border-dashed border-ink/30 text-xs text-ink/75">
                    Tidak ada gambar
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold">{o.classes?.title || 'Paket'}</h3>
                      {o.classes && <span className="chip">{paketLabel(o.classes)}</span>}
                    </div>
                    <span className={`chip ${st.cls}`}>{st.label}</span>
                  </div>

                  <p className="text-lg font-semibold text-flame">{rupiah(o.amount)}</p>
                  <div className="text-sm text-ink/80">
                    <p><strong>Pembeli:</strong> {o.profiles?.full_name || '-'} ({o.profiles?.email || '-'})</p>
                    <p><strong>Dikirim:</strong> {tgl(o.created_at)}</p>
                    {o.reviewed_at && <p><strong>Diproses:</strong> {tgl(o.reviewed_at)}</p>}
                    {o.note && <p className="mt-1 rounded-xl border border-ink/15 bg-paper px-3 py-2"><strong>Catatan pembeli:</strong> {o.note}</p>}
                    {o.admin_note && <p className="mt-1 rounded-xl border border-ink/15 bg-sun/40 px-3 py-2"><strong>Catatan admin:</strong> {o.admin_note}</p>}
                  </div>
                </div>

                {o.status === 'pending' && (
                  <div className="flex flex-wrap gap-2">
                    <button className="btn" disabled={busy} onClick={() => proses(o, 'approve')}>
                      {busy ? 'Memproses…' : 'Setujui & aktifkan'}
                    </button>
                    <button className="btn-o" disabled={busy} onClick={() => proses(o, 'reject')}>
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
