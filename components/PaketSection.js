'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { WA_ADMIN, SKD, rupiah, paketLabel, PAKET } from '@/lib/config';
import { supabase } from '@/lib/supabase';
import { api } from '@/lib/api';
import { loadMe } from '@/lib/useMe';
import { toast } from '@/lib/dialog';
import Price from './Price';
import PaketBanner from './PaketBanner';
import { Sk } from './Skeleton';

// Isi paket dalam kalimat singkat, sesuai jenisnya.
function isi(p) {
  const out = [];
  if (p.jumlah_tryout) out.push(`${p.jumlah_tryout} tryout berwaktu`);
  if (p.jumlah_latihan) out.push(`${p.jumlah_latihan} set latihan tanpa waktu`);
  if (p.package_type === 'campuran' && p.jumlah_tryout) out.push('Latihan per subtes di tiap tryout');
  if (p.jumlah_bacaan) out.push(`${p.jumlah_bacaan} bacaan`);
  if (p.package_type === 'topik' && p.topic_subtes) out.push(`Khusus ${SKD.kategori[p.topic_subtes]?.nama || p.topic_subtes}`);
  if (!out.length) out.push(PAKET[p.package_type]?.ringkas || 'Segera hadir');
  return out;
}

export default function PaketSection({ owned = [], buyer = null, orders = [], initialPickId = '', onOrderSubmitted = null }) {
  const router = useRouter();
  const [list, setList] = useState(null);
  const [gagal, setGagal] = useState(false);
  const [pick, setPick] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pickedInit, setPickedInit] = useState(false);

  const shown = list ? list.filter((p) => !owned.includes(p.id)) : null;
  const pendingSet = new Set((orders || []).filter((o) => o.status === 'pending').map((o) => o.class_id));

  const load = () => {
    setGagal(false);
    fetch('/api/paket', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setList)
      .catch(() => { setGagal(true); setList([]); });
  };
  useEffect(() => {
    load();
    const onFocus = () => load();
    const onVisible = () => { if (document.visibilityState === 'visible') load(); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  useEffect(() => {
    if (buyer && initialPickId && shown && !pickedInit) {
      const target = shown.find((p) => p.id === initialPickId);
      if (target && !pendingSet.has(target.id)) setPick(target);
      setPickedInit(true);
    }
  }, [buyer, initialPickId, shown, pickedInit]);

  useEffect(() => {
    if (pick) document.getElementById('cara-bayar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [pick]);

  useEffect(() => {
    if (!file) {
      setPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pilihPaket = async (p) => {
    if (buyer) {
      setPick(p);
      setFile(null);
      setNote('');
      return;
    }
    const { data } = await supabase.auth.getSession();
    if (data.session) router.push(`/tambah-paket?beli=${encodeURIComponent(p.id)}`);
    else router.push(`/login?beli=${encodeURIComponent(p.id)}`);
  };

  const kirimBukti = async (e) => {
    e.preventDefault();
    if (!pick) return;
    if (!file) return toast('Pilih foto atau screenshot bukti pembayaran QRIS terlebih dahulu.', 'warn');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('class_id', pick.id);
      fd.append('note', note.trim());
      fd.append('file', file);
      await api('/api/orders', { method: 'POST', body: fd });
      toast('Bukti pembayaran terkirim! Admin sudah diberitahu lewat email dan akan segera mengaktifkan paketmu.', 'success');
      setPick(null);
      setFile(null);
      setNote('');
      await loadMe({ force: true }).catch(() => {});
      onOrderSubmitted?.();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const waPesan = pick && buyer
    ? `Halo admin, saya ${buyer.name} (${buyer.email}) ingin menanyakan pembelian paket "${pick.title}" (${rupiah(pick.price)}).`
    : '';
  const waUrl = WA_ADMIN && waPesan ? `https://wa.me/${WA_ADMIN}?text=${encodeURIComponent(waPesan)}` : '';

  return (
    <div>
      {list === null && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => <Sk key={i} className="h-96 !rounded-2xl" />)}
        </div>
      )}
      {gagal && (
        <div className="card">
          <p className="font-semibold text-ink">Daftar paket belum bisa dimuat.</p>
          <p className="mt-1 text-sm text-muted">Periksa koneksi internetmu, lalu coba lagi.</p>
          <button type="button" className="btn mt-4" onClick={load}>Coba lagi</button>
        </div>
      )}
      {shown && !gagal && shown.length === 0 && (
        <p className="card text-sm text-muted">
          {owned.length > 0 ? 'Belum ada paket lain yang bisa ditambahkan saat ini.' : 'Belum ada paket yang dibuka.'} Hubungi admin jika butuh info terbaru.
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown?.map((p) => {
          const isPending = buyer && pendingSet.has(p.id);
          const selected = pick?.id === p.id;
          return (
            <article
              key={p.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-paper transition ${
                selected ? 'border-cobalt ring-2 ring-cobalt/30' : 'border-rule hover:border-edge'
              }`}
            >
              <PaketBanner p={p} />
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="chip">{paketLabel(p)}</span>
                </div>
                <h3 className="mt-3 font-serif text-xl font-medium leading-snug text-ink">{p.title}</h3>
                {p.description && <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.description}</p>}
                <ul className="mt-4 flex-1 space-y-1.5 border-t border-rule pt-4 text-sm text-ink">
                  {isi(p).map((x) => (
                    <li key={x} className="flex items-start gap-2">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 border-t border-rule pt-4">
                  <Price price={p.price} original={p.original_price} />
                </div>
                {isPending ? (
                  <span className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg border border-amberEdge bg-amberSoft px-4 py-2 text-center text-sm font-semibold text-amber">
                    Menunggu konfirmasi admin
                  </span>
                ) : (
                  <button type="button" className="btn mt-4 w-full" onClick={() => pilihPaket(p)}>Beli paket</button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {buyer && pick && (
        <form id="cara-bayar" onSubmit={kirimBukti} className="mt-7 scroll-mt-6 rounded-2xl border border-frame bg-frame p-5 text-white shadow-[0_18px_40px_-18px_rgba(23,32,51,0.35)] sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
            <div>
              <p className="text-xs font-medium text-slate-300">Konfirmasi pembayaran QRIS</p>
              <h3 className="font-serif text-2xl font-medium text-white">{pick.title}</h3>
            </div>
            <p className="tnum rounded-lg bg-white/10 px-3 py-1.5 text-base font-bold text-amberSoft">{rupiah(pick.price)}</p>
          </div>

          <div className="mt-5 grid gap-6 lg:grid-cols-[220px_1fr]">
            <div>
              <img src="/qris.png" alt="QRIS pembayaran" width={220} height={220} className="aspect-square w-full max-w-[220px] rounded-xl bg-white object-contain p-2" />
              <p className="mt-2 text-xs text-slate-300">Scan kode QRIS di atas dengan aplikasi bank atau e-wallet.</p>
            </div>

            <div className="space-y-4">
              <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-200">
                <li>Bayar tepat <strong className="tnum text-white">{rupiah(pick.price)}</strong> lewat QRIS.</li>
                <li>Unggah foto atau screenshot bukti transfer di bawah ini.</li>
                <li>Admin otomatis mendapat notifikasi email dan segera mengaktifkan paket di akunmu.</li>
              </ol>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-white" htmlFor="bukti-bayar">Bukti pembayaran (wajib)</label>
                <div className="flex flex-wrap items-center gap-3">
                  <label htmlFor="bukti-bayar" className="btn-o cursor-pointer !border-white/40 !bg-white/10 !text-white hover:!bg-white/20">
                    {file ? 'Ganti gambar bukti' : 'Pilih gambar bukti'}
                  </label>
                  <input
                    id="bukti-bayar"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                  {file && <span className="max-w-xs truncate text-xs text-slate-300">{file.name}</span>}
                </div>
                {preview && (
                  <img src={preview} alt="Pratinjau bukti bayar" width={320} height={208} className="mt-3 h-auto max-h-52 w-auto rounded-xl border border-white/25 bg-white object-contain" />
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-white" htmlFor="catatan-bayar">Catatan untuk admin (opsional)</label>
                <input
                  id="catatan-bayar"
                  className="input !border-white/30 !bg-white !text-ink"
                  placeholder="Contoh: Transfer a.n. Budi, pukul 11.30"
                  maxLength={300}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button type="submit" className="btn !border-white !bg-white !text-ink hover:!bg-paper" disabled={submitting}>
                  {submitting ? 'Mengirim bukti…' : 'Kirim bukti pembayaran'}
                </button>
                <button type="button" className="btn-o !border-white/40 !bg-transparent !text-white hover:!bg-white/10" disabled={submitting} onClick={() => setPick(null)}>
                  Tutup
                </button>
                {waUrl && (
                  <a href={waUrl} target="_blank" rel="noreferrer" className="text-xs text-slate-300 underline underline-offset-4 hover:text-white">
                    Butuh bantuan? Chat WhatsApp admin
                  </a>
                )}
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
