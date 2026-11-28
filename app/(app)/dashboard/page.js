'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useMe } from '@/lib/useMe';
import { SKD, paketLabel, totalSoal, subtesAda } from '@/lib/config';
import PaketBanner from '@/components/PaketBanner';

const tgl = (s) => new Date(s).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const selesaiApa = (t) => t.attempts.some((a) => a.finished_at);

function Item({ t, paket }) {
  const uji = t.attempts.filter((a) => a.mode === 'tryout');
  const lat = t.attempts.filter((a) => a.mode === 'latihan');
  const berjalan = uji.some((a) => !a.finished_at);
  const riwayat = t.attempts
    .filter((a) => a.finished_at)
    .sort((x, y) => y.finished_at.localeCompare(x.finished_at));
  const n = totalSoal(t.counts);
  const subs = subtesAda(t.counts);
  const khususLatihan = t.kind === 'latihan';
  const bolehLatihan = khususLatihan || paket.package_type === 'campuran';
  const rincian = t.counts ? subs.map((k) => `${t.counts[k]} ${k}`).join(', ') : '';
  const meta = [];
  if (n === 0) meta.push('Belum ada soal');
  else if (n !== null) meta.push(`${n} soal${subs.length > 1 && n !== SKD.total ? ` (${rincian})` : ''}`);
  if (!khususLatihan && n !== 0) meta.push(`${t.duration_minutes} menit`);
  if (khususLatihan && n) meta.push('tanpa batas waktu');

  return (
    <div className="py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-ink">{t.title}</p>
            <span className={`rounded-md border px-2 py-0.5 text-xs font-medium ${khususLatihan ? 'border-edge bg-subtle text-ink' : 'border-amberEdge bg-amberSoft text-amber'}`}>
              {khususLatihan ? 'Latihan' : 'Tryout'}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-muted">{meta.join(', ')}</p>
        </div>
        {!khususLatihan && (
          <Link
            href={`/tryout/${t.id}`}
            aria-disabled={n === 0}
            className={`btn w-full sm:w-auto ${n === 0 ? 'pointer-events-none opacity-45' : ''}`}
          >
            {berjalan ? 'Lanjutkan' : uji.some((a) => a.finished_at) ? 'Ulangi' : 'Mulai'}
          </Link>
        )}
      </div>

      {bolehLatihan && subs.length > 0 && (
        <div className="mt-3 text-sm">
          <p className="text-xs font-medium text-muted">{khususLatihan ? 'Pilih subtes untuk dikerjakan' : 'Latihan tanpa waktu'}</p>
          <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${subs.length}, minmax(0, 1fr))` }}>
            {subs.map((k) => (
              <Link key={k} href={`/latihan/${t.id}/${k}`} className="btn-o flex-col text-center leading-tight">
                <span>{khususLatihan && subs.length === 1 ? `Mulai ${k}` : k}</span>
                {lat.some((a) => a.subtes === k && !a.finished_at) && <span className="text-xs font-semibold text-brand">lanjutkan</span>}
              </Link>
            ))}
          </div>
        </div>
      )}

      {riwayat.length > 0 && (
        <ul className="mt-3 space-y-2 text-sm">
          {riwayat.slice(0, 2).map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border border-rule bg-paper px-4 py-2.5">
              <span className="text-muted">
                {a.mode === 'latihan' ? `Latihan ${a.subtes}` : 'Tryout'}, {tgl(a.finished_at)}
              </span>
              <span className="tnum font-semibold text-ink">
                {a.mode === 'latihan' ? `Skor ${a.score_total}` : `Total ${a.score_total}`}
              </span>
              <Link href={`/hasil/${a.id}`} className="font-semibold text-brand underline-offset-4 hover:underline">Nilai dan pembahasan</Link>
            </li>
          ))}
          {riwayat.length > 2 && (
            <li><Link href="/riwayat" className="font-semibold text-brand underline-offset-4 hover:underline">Lihat {riwayat.length - 2} riwayat lainnya</Link></li>
          )}
        </ul>
      )}
    </div>
  );
}

export default function Dashboard() {
  const me = useMe();
  const [open, setOpen] = useState(null);
  useEffect(() => {
    if (open) document.getElementById(`paket-${open}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [open]);
  if (!me) return null;

  const murid = me.profile.role !== 'admin';
  const ownedIds = new Set(me.classes.map((c) => c.id));
  const pendingOrders = (me.orders || []).filter((o) => o.status === 'pending' && !ownedIds.has(o.class_id));
  const latestRejected = (me.orders || []).find(
    (o) => o.status === 'rejected' && !ownedIds.has(o.class_id) && !pendingOrders.some((p) => p.class_id === o.class_id)
  );

  return (
    <>
      <div className="border-b border-rule pb-5">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Halo, {me.profile.full_name}</h1>
        <p className="mt-1 text-sm text-muted">Pilih paket aktifmu di bawah untuk mulai tryout atau latihan.</p>
      </div>

      {me.announcements.length > 0 && (
        <section className="mt-6 rounded-2xl border-2 border-frame bg-frame p-5 text-white shadow-[4px_4px_0_0_#c23b0a] sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gold">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d="M3 11v3a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /></svg>
            Pengumuman terbaru
          </div>
          <div className="mt-3 divide-y divide-white/15">
            {me.announcements.map((a) => (
              <div key={a.id} className="py-3 first:pt-0 last:pb-0">
                <p className="text-base font-semibold leading-snug sm:text-lg">{a.title}</p>
                {a.body && <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">{a.body}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {murid && !me.profile.instansi_id && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amberEdge bg-amberSoft p-4 text-sm text-amber">
          <p className="font-medium">Pilih instansi tujuanmu supaya kamu masuk ke ranking per instansi.</p>
          <Link href="/profil" className="btn-ink">Lengkapi profil</Link>
        </div>
      )}

      {murid && pendingOrders.length > 0 && (
        <div className="mt-5 rounded-2xl border border-rule bg-white p-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-amberEdge bg-amberSoft px-2 py-0.5 text-xs font-semibold text-amber">Menunggu verifikasi</span>
            <p className="font-semibold text-ink">Pembelian sedang diproses admin</p>
          </div>
          <p className="mt-1.5 text-muted">
            Paket {pendingOrders.map((o) => `"${o.class_title}"`).join(', ')} menunggu pengecekan bukti pembayaran. Setelah disetujui, paket langsung muncul di bawah ini.
          </p>
        </div>
      )}

      {murid && latestRejected && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-crimsonEdge bg-crimsonSoft p-4 text-sm text-crimson">
          <div>
            <p className="font-semibold">Pembayaran paket &ldquo;{latestRejected.class_title}&rdquo; belum disetujui</p>
            {latestRejected.admin_note && <p className="mt-0.5">Catatan admin: {latestRejected.admin_note}</p>}
          </div>
          <Link href={`/tambah-paket?beli=${encodeURIComponent(latestRejected.class_id)}`} className="btn">Unggah ulang bukti</Link>
        </div>
      )}

      {me.classes.length === 0 && (
        <div className="sheet mt-6">
          <h2 className="font-display text-2xl font-bold text-ink">Belum ada paket aktif</h2>
          <p className="mt-1.5 max-w-lg text-sm text-muted">
            Untuk mengerjakan tryout, pilih paket kelas dulu, bayar lewat QRIS, lalu unggah bukti bayar agar admin mengaktifkan paketmu.
          </p>
          <Link href="/tambah-paket" className="btn mt-5">Pilih dan beli paket</Link>
        </div>
      )}

      {me.classes.length > 0 && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {me.classes.map((c) => {
            const total = c.tryouts.length;
            const selesai = c.tryouts.filter(selesaiApa).length;
            const bacaan = c.package_type === 'bacaan';
            const isOpen = open === c.id;
            return (
              <article
                key={c.id}
                className={`flex flex-col overflow-hidden rounded-2xl border-2 bg-white transition ${
                  isOpen ? 'border-brand shadow-[5px_5px_0_0_#c23b0a]' : 'border-frame shadow-[4px_4px_0_0_#0f1e33] hover:-translate-y-0.5'
                }`}
              >
                <PaketBanner p={c} />
                <div className="flex flex-1 flex-col p-5">
                  <span className="chip self-start">{paketLabel(c)}</span>
                  <h2 className="mt-3 flex-1 font-display text-xl font-bold leading-snug text-ink">{c.title}</h2>
                  {bacaan ? (
                    <p className="mt-5 text-sm text-muted">{c.materials.length} materi bacaan</p>
                  ) : (
                    <>
                      <div className="tnum mt-5 flex items-center justify-between text-xs font-medium text-muted">
                        <span>Progres pengerjaan</span>
                        <span className="text-ink">{selesai}/{total} selesai</span>
                      </div>
                      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-subtle">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${total ? (selesai / total) * 100 : 0}%` }} />
                      </div>
                    </>
                  )}
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : c.id)}
                    className={`mt-5 w-full ${isOpen ? 'btn-o' : 'btn'}`}
                  >
                    {isOpen ? 'Tutup isi paket' : 'Buka isi paket'}
                  </button>
                </div>
              </article>
            );
          })}
          {murid && (
            <Link
              href="/tambah-paket"
              className="flex min-h-[16rem] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-edge bg-white p-6 text-center transition hover:border-brand hover:bg-subtle/60"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white shadow-[2px_2px_0_0_#0f1e33]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-6 w-6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              </span>
              <span className="font-display text-xl font-bold text-ink">Tambah paket</span>
              <span className="max-w-[16rem] text-sm text-muted">Pilih paket lain, bayar lewat QRIS, lalu unggah bukti bayar di web.</span>
            </Link>
          )}
        </div>
      )}

      {me.classes.length > 0 && !open && (
        <p className="mt-6 rounded-xl border border-dashed border-rule bg-white px-4 py-3 text-center text-sm text-muted">
          Klik <strong>Buka isi paket</strong> pada salah satu kartu di atas untuk melihat daftar tryout dan materinya.
        </p>
      )}

      <div className="mt-6 space-y-4">
        {me.classes.filter((c) => c.id === open).map((c) => (
          <section key={c.id} id={`paket-${c.id}`} className="sheet scroll-mt-20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-ink">{c.title}</h2>
              <Link href="/riwayat" className="text-sm font-semibold text-brand underline-offset-4 hover:underline">Semua riwayat nilai</Link>
            </div>
            {c.tryouts.length === 0 && c.materials.length === 0 && (
              <p className="mt-3 text-sm text-muted">Belum ada isi yang dibuka di paket ini.</p>
            )}
            {c.tryouts.length > 0 && (
              <div className="mt-3 divide-y divide-rule border-t border-rule">
                {c.tryouts.map((t) => <Item key={t.id} t={t} paket={c} />)}
              </div>
            )}
            {c.materials.length > 0 && (
              <div className="mt-4 border-t border-rule pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Materi bacaan</p>
                <ul className="mt-2.5 space-y-2">
                  {c.materials.map((m) => (
                    <li key={m.id}>
                      <Link href={`/bacaan/${m.id}`} className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-rule bg-paper px-4 py-2.5 text-sm font-medium text-ink transition hover:border-brand hover:bg-subtle">
                        <span className="min-w-0 truncate">{m.title}</span>
                        <span className="shrink-0 font-semibold text-brand">Baca</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
