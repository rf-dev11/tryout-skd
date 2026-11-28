'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useMe, loadMe } from '@/lib/useMe';
import { SKD, totalSoal } from '@/lib/config';
import { toast, confirmBox } from '@/lib/dialog';
import { invalidateCache } from '@/lib/cache';
import { updateStudentPresence } from '@/lib/presence';

const fmt = (s) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
const maxPts = (f) => Math.max(0, ...Object.values(f.pts));

export default function Exam({ id, mode = 'tryout', subtes = null }) {
  const router = useRouter();
  const me = useMe();
  const latihan = mode === 'latihan';
  const [d, setD] = useState(null);
  const [ans, setAns] = useState({});
  const [fb, setFb] = useState({});
  const [ragu, setRagu] = useState({});
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(0);
  const [sheet, setSheet] = useState(false);
  const [busy, setBusy] = useState(false);
  const offset = useRef(0);
  const endsAt = useRef(0);
  const sheetTriggerRef = useRef(null);
  const sheetCloseRef = useRef(null);

  useEffect(() => {
    if (!sheet) return undefined;
    requestAnimationFrame(() => sheetCloseRef.current?.focus());
    const onKey = (ev) => {
      if (ev.key === 'Escape') {
        setSheet(false);
        requestAnimationFrame(() => sheetTriggerRef.current?.focus());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheet]);

  const start = async () => {
    setBusy(true);
    try {
      const r = await api(`/api/tryout/${id}/start`, { method: 'POST', body: { mode, subtes } });
      if (r.finished) return router.replace(`/hasil/${r.attempt_id}`);
      if (r.ends_at) {
        offset.current = new Date(r.now).getTime() - Date.now();
        endsAt.current = new Date(r.ends_at).getTime();
        setLeft(Math.max(0, Math.floor((endsAt.current - new Date(r.now).getTime()) / 1000)));
      }
      setAns(r.answers);
      setFb(r.feedback || {});
      try { setRagu(JSON.parse(localStorage.getItem(`ragu:${r.attempt_id}`) || '{}')); } catch {}
      setD(r);
      updateStudentPresence({ page: latihan ? 'latihan' : 'tryout', title: r.tryout?.title || '' });
      loadMe({ force: true }).catch(() => {});
    } catch (e) {
      toast(e.message, 'error');
    }
    setBusy(false);
  };

  const finish = useCallback(async () => {
    if (!d) return;
    setBusy(true);
    try {
      await api(`/api/attempt/${d.attempt_id}/finish`, { method: 'POST' });
      invalidateCache('student:riwayat');
      invalidateCache('ranking:');
      invalidateCache('hasil:');
      loadMe({ force: true }).catch(() => {});
      router.replace(`/hasil/${d.attempt_id}`);
    } catch (e) {
      toast(e.message, 'error');
      setBusy(false);
    }
  }, [d, router]);

  useEffect(() => {
    if (!d || latihan) return undefined;
    const t = setInterval(() => {
      const s = Math.max(0, Math.floor((endsAt.current - (Date.now() + offset.current)) / 1000));
      setLeft(s);
      if (s === 0) {
        clearInterval(t);
        finish();
      }
    }, 500);
    return () => clearInterval(t);
  }, [d, finish, latihan]);

  const toggleRagu = (qid) =>
    setRagu((r) => {
      const n = { ...r };
      if (n[qid]) delete n[qid];
      else n[qid] = 1;
      try { localStorage.setItem(`ragu:${d.attempt_id}`, JSON.stringify(n)); } catch {}
      return n;
    });

  const pick = async (q, o) => {
    if (latihan) {
      if (ans[q.id]) return;
      setAns((a) => ({ ...a, [q.id]: o.id }));
      try {
        const r = await api(`/api/attempt/${d.attempt_id}/answer`, { method: 'POST', body: { question_id: q.id, option_id: o.id } });
        setAns((a) => ({ ...a, [q.id]: r.option_id }));
        setFb((f) => ({ ...f, [q.id]: r.feedback }));
      } catch (e) {
        toast(e.message, 'error');
        setAns((a) => { const n = { ...a }; delete n[q.id]; return n; });
      }
      return;
    }
    const next = ans[q.id] === o.id ? null : o.id;
    setAns((a) => {
      const n = { ...a };
      if (next) n[q.id] = next;
      else delete n[q.id];
      return n;
    });
    api(`/api/attempt/${d.attempt_id}/answer`, {
      method: 'POST',
      body: { question_id: q.id, option_id: next },
    }).catch((e) => toast('Jawaban belum tersimpan: ' + e.message, 'error'));
  };

  useEffect(() => { window.scrollTo({ top: 0 }); }, [i]);

  const info = me?.classes.flatMap((c) => c.tryouts).find((t) => t.id === id);
  const nSoal = info ? totalSoal(info.counts) : null;
  const rincian = info?.counts ? Object.keys(SKD.kategori).filter((k) => info.counts[k] > 0).map((k) => `${info.counts[k]} ${k}`).join(', ') : '';

  if (!d) {
    return (
      <div className="auth-wrap">
        <div className="w-full max-w-xl">
          <div className="sheet sm:!p-8">
            <div className="flex items-center gap-2.5 border-b border-rule pb-4">
              <img src="/logo.png" alt="Logo OneShoot ASN" width={36} height={36} className="h-9 w-9 rounded-full object-contain" />
              <span className="font-display text-xl font-bold text-ink">OneShoot <span className="text-brand">ASN</span></span>
            </div>
            <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-ink">
              {info?.title || (me ? 'Tryout SKD' : '…')}{latihan && `, latihan ${subtes}`}
            </h1>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
              {latihan ? (
                <>
                  <li>{SKD.kategori[subtes].nama}, tanpa batas waktu.</li>
                  <li>Kunci dan pembahasan langsung muncul setelah kamu memilih. Jawaban tidak bisa diubah.</li>
                  <li>Latihan tidak masuk ranking.</li>
                </>
              ) : (
                <>
                  <li>{nSoal ? `${nSoal} soal: ${rincian}.` : `${SKD.total} soal: ${SKD.kategori.TWK.jumlah} TWK, ${SKD.kategori.TIU.jumlah} TIU, ${SKD.kategori.TKP.jumlah} TKP.`}</li>
                  <li>Waktu {info?.duration_minutes || SKD.durasi} menit. Timer tetap berjalan walau halaman ditutup.</li>
                  <li>Jawaban tersimpan otomatis. Klik pilihan yang sama lagi untuk membatalkan. Tandai soal ragu dengan tombol Ragu-ragu.</li>
                </>
              )}
            </ul>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button type="button" className="btn" disabled={busy} onClick={start}>{busy ? 'Menyiapkan…' : 'Mulai atau lanjutkan'}</button>
              <button type="button" className="btn-o" onClick={() => router.push('/dashboard')}>Kembali ke dashboard</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const qs = d.questions;
  const q = qs[i];
  if (!q) return <p className="p-8 text-sm text-muted">Belum ada soal{latihan ? ` ${subtes}` : ''} di tryout ini.</p>;
  const done = Object.keys(ans).length;
  const nRagu = qs.filter((x) => ragu[x.id]).length;
  const f = fb[q.id];
  const locked = latihan && !!ans[q.id];

  const benar = (x) => fb[x.id] && ans[x.id] && fb[x.id].pts[ans[x.id]] === maxPts(fb[x.id]);
  const cell = (x) => {
    if (ragu[x.id]) return 'border-amberEdge bg-amberSoft text-amber';
    if (latihan && fb[x.id]) return benar(x) ? 'border-forestEdge bg-forestSoft text-forest' : 'border-crimsonEdge bg-crimsonSoft text-crimson line-through';
    return ans[x.id] ? 'border-frame bg-frame text-white' : 'border-edge bg-white text-ink';
  };

  const daftarSoal = (pilih) => (
    <>
      {Object.keys(SKD.kategori).map((k) => {
        const items = qs.map((x, n) => [x, n]).filter(([x]) => x.category === k);
        if (!items.length) return null;
        return (
          <div key={k} className="mb-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{k}</p>
            <div className="flex flex-wrap gap-1.5">
              {items.map(([x, n]) => (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => pilih(n)}
                  className={`tnum h-11 w-11 rounded-lg border text-sm font-medium ${cell(x)} ${n === i ? 'ring-2 ring-brand ring-offset-2' : ''}`}
                >
                  {n + 1}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-rule pt-3 text-xs text-muted">
        {latihan ? (
          <>
            <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-3 rounded border border-forestEdge bg-forestSoft" />Tepat</span>
            <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-3 rounded border border-crimsonEdge bg-crimsonSoft" />Kurang tepat</span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-3 rounded border border-frame bg-frame" />Terjawab</span>
            <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-3 rounded border border-amberEdge bg-amberSoft" />Ragu-ragu</span>
          </>
        )}
        <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-3 rounded border border-edge bg-white" />Belum dijawab</span>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-10 border-b border-white/15 bg-frame text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{d.tryout.title}{latihan && `, latihan ${subtes}`}</p>
            <p className="tnum text-xs text-slate-300">
              {done} dari {qs.length} soal terjawab{nRagu > 0 && `, ${nRagu} ragu-ragu`}
            </p>
          </div>
          {!latihan && (
            <div className={`tnum rounded-lg border px-3 py-1 text-base font-bold sm:px-3.5 sm:text-lg ${left < 300 ? 'border-crimsonEdge bg-crimson text-white' : 'border-gold bg-gold text-frame'}`}>
              {fmt(left)}
            </div>
          )}
          <button
            type="button"
            className="btn !border-white !bg-white !px-3.5 !text-ink hover:!bg-paper"
            disabled={busy}
            onClick={async () => {
              const info = [];
              if (qs.length - done) info.push(`${qs.length - done} soal belum dijawab`);
              if (nRagu) info.push(`${nRagu} soal masih ragu-ragu`);
              const label = latihan ? 'latihan' : 'tryout';
              if (await confirmBox(info.length ? `${info.join(', ')}. Akhiri ${label} sekarang?` : `Akhiri ${label} sekarang?`, { title: `Akhiri ${label}?`, okText: 'Ya, akhiri', cancelText: 'Lanjut mengerjakan' })) finish();
            }}
          >
            Selesai
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-5 px-3 py-4 pb-28 sm:px-6 sm:py-6 lg:grid-cols-[1fr_320px] lg:pb-8">
        <section className="card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3">
            <p className="tnum text-sm font-medium text-muted">
              {SKD.kategori[q.category].nama} &middot; Soal <strong className="text-ink">{i + 1}</strong> dari {qs.length}
            </p>
            {!latihan && (
              <button
                type="button"
                className={`${ragu[q.id] ? 'rounded-lg border border-amberEdge bg-amberSoft px-3 py-1.5 text-sm font-semibold text-amber' : 'btn-o !px-3'} shrink-0`}
                onClick={() => toggleRagu(q.id)}
              >
                {ragu[q.id] ? 'Batal ragu' : 'Ragu-ragu'}
              </button>
            )}
          </div>

          {q.body && <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-ink">{q.body}</p>}
          {q.image_url && <img src={q.image_url} alt="Gambar soal" width={640} height={384} className="mt-4 h-auto max-h-96 w-auto max-w-full rounded-xl border border-rule" />}

          <div className="mt-5 space-y-2.5">
            {q.options.map((o) => {
              const on = ans[q.id] === o.id;
              const max = f ? maxPts(f) : 0;
              const kunci = !!f && max > 0 && f.pts[o.id] === max;
              const warna = latihan && f
                ? kunci ? 'border-forestEdge bg-forestSoft text-ink' : on ? 'border-crimsonEdge bg-crimsonSoft text-ink' : 'border-edge bg-white'
                : on ? 'border-frame bg-frame text-white' : 'border-edge bg-white text-ink hover:border-ink hover:bg-subtle';
              const dark = warna.includes('text-white');
              return (
                <button
                  key={o.id}
                  type="button"
                  disabled={locked}
                  onClick={() => pick(q, o)}
                  className={`flex min-h-12 w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${warna}`}
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${dark ? 'border-white/40 bg-white/15 text-white' : 'border-edge bg-subtle text-ink'}`}>
                    {o.label}
                  </span>
                  <span className="flex-1 space-y-2">
                    {o.body && <span className="block whitespace-pre-wrap leading-snug">{o.body}</span>}
                    {o.image_url && <img src={o.image_url} alt={`Pilihan ${o.label}`} width={320} height={192} className="h-auto max-h-48 w-auto max-w-full rounded-lg bg-white" />}
                  </span>
                  {latihan && f && (
                    <span className="shrink-0 text-xs font-semibold">
                      {on && 'Jawabanmu'}{on && kunci && ', '}{kunci && (q.category === 'TKP' ? 'Poin tertinggi' : 'Kunci')}
                      {q.category === 'TKP' && ` (${f.pts[o.id]} poin)`}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {latihan && f && (f.explanation || f.explanation_image_url) && (
            <div className="mt-5 rounded-xl border border-rule bg-subtle p-4 text-sm text-ink">
              <p className="font-semibold">Pembahasan</p>
              {f.explanation && <p className="mt-1 whitespace-pre-wrap leading-relaxed">{f.explanation}</p>}
              {f.explanation_image_url && <img src={f.explanation_image_url} alt="Gambar pembahasan" width={640} height={320} className="mt-2 h-auto max-h-80 w-auto max-w-full rounded-xl border border-rule" />}
            </div>
          )}

          <div className="mt-6 hidden items-center justify-between gap-2 border-t border-rule pt-4 lg:flex">
            <button type="button" className="btn-o" disabled={i === 0} onClick={() => setI(i - 1)}>Sebelumnya</button>
            <button type="button" className="btn" disabled={i === qs.length - 1} onClick={() => setI(i + 1)}>Berikutnya</button>
          </div>
        </section>

        <aside className="card hidden h-fit lg:block">
          {daftarSoal((n) => setI(n))}
        </aside>
      </main>

      {/* Ponsel: bar navigasi tetap di bawah layar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <div className="grid grid-cols-[1fr_auto_1fr] gap-2 p-2.5">
          <button type="button" className="btn-o" disabled={i === 0} onClick={() => setI(i - 1)}>Sebelumnya</button>
          <button type="button" ref={sheetTriggerRef} className="btn-o tnum font-semibold" aria-label="Buka daftar soal" aria-expanded={sheet} onClick={() => setSheet(true)}>
            Soal {i + 1}/{qs.length}
          </button>
          <button type="button" className="btn" disabled={i === qs.length - 1} onClick={() => setI(i + 1)}>Berikutnya</button>
        </div>
      </div>

      {sheet && (
        <div className="fixed inset-0 z-30 flex items-end bg-frame/50 lg:hidden" onClick={() => { setSheet(false); requestAnimationFrame(() => sheetTriggerRef.current?.focus()); }}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Daftar soal"
            className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl border-t border-rule bg-paper p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-rule pb-3">
              <p className="font-display text-xl font-bold text-ink">Daftar soal</p>
              <button type="button" ref={sheetCloseRef} className="btn-o !px-3" onClick={() => { setSheet(false); requestAnimationFrame(() => sheetTriggerRef.current?.focus()); }}>Tutup</button>
            </div>
            {daftarSoal((n) => { setI(n); setSheet(false); requestAnimationFrame(() => sheetTriggerRef.current?.focus()); })}
          </div>
        </div>
      )}
    </div>
  );
}
