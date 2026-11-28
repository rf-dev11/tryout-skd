'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { SKD } from '@/lib/config';
import { Sk, LoadError } from '@/components/Skeleton';

export default function Hasil() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  const [qi, setQi] = useState(0);
  const [jump, setJump] = useState(false);
  const qRef = useRef(null);
  useEffect(() => { if (jump) qRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [qi]);

  const load = () => {
    setError('');
    api(`/api/attempt/${id}`).then(setD).catch((e) => setError(e.message));
  };
  useEffect(load, [id]);

  if (error) return <LoadError message={error} onRetry={load} />;
  if (!d) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Sk className="h-9 w-72 max-w-full" />
        <div className="grid gap-4 sm:grid-cols-[1fr_2fr]"><Sk className="h-40 !rounded-2xl" /><Sk className="h-40 !rounded-2xl" /></div>
        <Sk className="h-64 !rounded-2xl" />
      </div>
    );
  }

  const { attempt: a, questions, answers } = d;
  const latihan = a.mode === 'latihan';
  const skor = { TWK: a.score_twk, TIU: a.score_tiu, TKP: a.score_tkp };
  const ada = Object.keys(SKD.kategori).filter((k) => questions.some((q) => q.category === k));
  const penuh = ada.length === Object.keys(SKD.kategori).length;
  const lolos = ada.every((k) => skor[k] >= SKD.kategori[k].ambang);

  const per = {};
  let tepat = 0;
  questions.forEach((q) => {
    const max = Math.max(...q.options.map((o) => o.points));
    const ch = q.options.find((o) => o.id === answers[q.id]);
    if (ch && ch.points === max) tepat++;
    if (!q.topic) return;
    const t = (per[`${q.category}|${q.topic}`] ||= { category: q.category, topic: q.topic, n: 0, tepat: 0, got: 0, max: 0 });
    t.n++;
    t.max += max;
    t.got += ch ? ch.points : 0;
    if (ch && ch.points === max) t.tepat++;
  });
  const topik = Object.values(per)
    .map((t) => ({ ...t, pct: t.max ? Math.round((t.got / t.max) * 100) : 0 }))
    .sort((x, y) => x.pct - y.pct);
  const lemah = topik.filter((t) => t.pct < 70).slice(0, 3);

  const maxOf = (q) => Math.max(...q.options.map((o) => o.points));
  const pilihan = (q) => q.options.find((o) => o.id === answers[q.id]);
  const status = (q) => {
    const ch = pilihan(q);
    if (!ch) return 'kosong';
    if (ch.points === maxOf(q)) return 'benar';
    return q.category === 'TKP' ? 'sebagian' : 'salah';
  };
  const CELL = {
    benar: 'border-forestEdge bg-forestSoft text-forest',
    salah: 'border-crimsonEdge bg-crimsonSoft text-crimson',
    sebagian: 'border-amberEdge bg-amberSoft text-amber',
    kosong: 'border-rule bg-white text-muted',
  };
  const LABEL = { benar: 'Benar', salah: 'Salah', sebagian: 'Poin sebagian', kosong: 'Tidak dijawab' };
  const jumlah = { benar: 0, salah: 0, sebagian: 0, kosong: 0 };
  questions.forEach((q) => { jumlah[status(q)]++; });
  const curN = Math.min(qi, questions.length - 1);
  const cur = questions[curN];
  const ke = (n) => { setQi(n); setJump(true); };

  return (
    <>
      <Link href="/riwayat" className="text-sm font-semibold text-brand underline-offset-4 hover:underline">Kembali ke riwayat</Link>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        {d.tryout.title}{latihan && `, latihan ${a.subtes}`}
      </h1>

      {latihan ? (
        <div className="mt-5 max-w-sm rounded-2xl border-2 border-frame bg-white p-6 shadow-[4px_4px_0_0_#0f1e33]">
          <p className="text-xs font-medium text-muted">Skor latihan {a.subtes}</p>
          <p className="tnum mt-1 font-display text-5xl font-bold text-ink">{a.score_total}</p>
          <p className="mt-2 text-sm text-muted">{tepat} dari {questions.length} soal tepat. Latihan tidak masuk ranking.</p>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_2fr]">
          <div className={`rounded-2xl border-2 p-6 ${lolos ? 'border-frame bg-frame text-white shadow-[4px_4px_0_0_#c23b0a]' : 'border-amberEdge bg-amberSoft text-amber'}`}>
            <p className={`text-xs font-semibold ${lolos ? 'text-gold' : 'text-amber'}`}>Skor total SKD</p>
            <p className="tnum mt-1 font-display text-5xl font-bold">{a.score_total}</p>
            <p className={`mt-2 text-sm ${lolos ? 'text-slate-200' : 'text-amber'}`}>
              {lolos ? (penuh ? 'Memenuhi nilai ambang batas semua kategori.' : 'Memenuhi nilai ambang batas kategori yang diuji.') : 'Belum memenuhi nilai ambang batas.'}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {Object.entries(SKD.kategori).filter(([k]) => ada.includes(k)).map(([k, v]) => {
              const ok = skor[k] >= v.ambang;
              return (
                <div key={k} className="card flex flex-col justify-between !p-4 sm:!p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">{k}</p>
                    <p className="tnum mt-1 font-display text-3xl font-bold text-ink sm:text-4xl">{skor[k]}</p>
                    <p className="tnum mt-1 text-xs text-muted">Ambang batas {v.ambang} / {v.jumlah * 5}</p>
                  </div>
                  <span className={`mt-3 self-start rounded-md border px-2.5 py-0.5 text-xs font-semibold ${ok ? 'border-forestEdge bg-forestSoft text-forest' : 'border-crimsonEdge bg-crimsonSoft text-crimson'}`}>
                    {ok ? 'Memenuhi' : 'Belum memenuhi'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {topik.length > 0 && (
        <section className="card mt-6">
          <h2 className="font-display text-2xl font-bold text-ink">Analisis per topik</h2>
          {lemah.length > 0 && (
            <p className="mt-2 rounded-xl border border-amberEdge bg-amberSoft px-4 py-2.5 text-sm text-amber">
              <strong>Prioritas belajar:</strong> {lemah.map((t) => `${t.topic} (${t.category}, ${t.pct}%)`).join('; ')}.
            </p>
          )}
          <div className="mt-4 space-y-3.5">
            {topik.map((t) => (
              <div key={`${t.category}${t.topic}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <span className="font-semibold text-ink">{t.topic} <span className="font-normal text-muted">({t.category})</span></span>
                  <span className="tnum text-muted">
                    {t.category === 'TKP' ? `${t.got} dari ${t.max} poin` : `${t.tepat} dari ${t.n} tepat`}, <strong className="text-ink">{t.pct}%</strong>
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-subtle">
                  <div className={`h-full rounded-full ${t.pct < 70 ? 'bg-crimsonEdge' : 'bg-brand'}`} style={{ width: `${t.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">Hanya soal yang diberi topik oleh admin yang masuk analisis.</p>
        </section>
      )}

      <div className="mt-10 border-t border-rule pt-6">
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">Pembahasan soal</h2>
        <p className="mt-1 text-sm text-muted">Pilih nomor soal untuk melihat jawabanmu, kunci, dan penjelasannya satu per satu.</p>
      </div>

      {cur && (
        <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_320px] lg:items-start">
          <aside className="card order-1 lg:sticky lg:top-20 lg:order-2">
            <div className="max-h-52 space-y-3 overflow-y-auto pr-1 lg:max-h-[60vh]">
              {ada.map((k) => (
                <div key={k}>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">{k}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {questions.map((q, n) => q.category === k && (
                      <button
                        key={q.id}
                        type="button"
                        aria-label={`Soal ${n + 1}, ${LABEL[status(q)]}`}
                        aria-current={n === curN ? 'true' : undefined}
                        onClick={() => ke(n)}
                        className={`tnum h-11 w-11 rounded-lg border text-sm font-medium transition ${CELL[status(q)]} ${n === curN ? 'ring-2 ring-brand ring-offset-2' : ''}`}
                      >
                        {n + 1}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-rule pt-3 text-xs text-muted">
              {Object.keys(LABEL).map((k) => (k === 'sebagian' && jumlah[k] === 0 ? null : (
                <li key={k} className="flex items-center gap-2">
                  <span className={`h-3.5 w-3.5 shrink-0 rounded border ${CELL[k]}`} />
                  <span>{LABEL[k]} ({jumlah[k]})</span>
                </li>
              )))}
            </ul>
          </aside>

          <article ref={qRef} className="card order-2 scroll-mt-20 lg:order-1">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
              <p className="tnum text-sm font-medium text-muted">
                {cur.category}{cur.topic && `, ${cur.topic}`} &middot; Soal <strong className="text-ink">{curN + 1}</strong> dari {questions.length}
              </p>
              <span className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${CELL[status(cur)]}`}>{LABEL[status(cur)]}</span>
            </div>

            {cur.body && <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-ink">{cur.body}</p>}
            {cur.image_url && <img src={cur.image_url} alt="Gambar soal" width={640} height={384} className="mt-4 h-auto max-h-80 w-auto max-w-full rounded-xl border border-rule" />}

            <div className="mt-5 space-y-2">
              {cur.options.map((o) => {
                const tkp = cur.category === 'TKP';
                const kunci = o.points === maxOf(cur) && maxOf(cur) > 0;
                const jawab = answers[cur.id] === o.id;
                const tone = kunci
                  ? 'border-forestEdge bg-forestSoft text-ink'
                  : jawab
                  ? (tkp ? 'border-amberEdge bg-amberSoft text-ink' : 'border-crimsonEdge bg-crimsonSoft text-ink')
                  : 'border-rule bg-white text-ink';
                const tag = [];
                if (jawab) tag.push(kunci ? 'Jawabanmu, benar' : tkp ? 'Jawabanmu' : 'Jawabanmu, salah');
                else if (kunci) tag.push(tkp ? 'Poin tertinggi' : 'Kunci jawaban');
                if (tkp) tag.push(`${o.points} poin`);
                return (
                  <div key={o.id} className={`flex flex-wrap items-start gap-x-3 gap-y-1 rounded-xl border px-3.5 py-3 text-sm ${tone}`}>
                    <span className="font-bold">{o.label}</span>
                    <span className="min-w-0 flex-1 space-y-2">
                      {o.body && <span className="block whitespace-pre-wrap">{o.body}</span>}
                      {o.image_url && <img src={o.image_url} alt={`Pilihan ${o.label}`} width={320} height={160} className="h-auto max-h-40 w-auto max-w-full rounded-lg bg-white" />}
                    </span>
                    {tag.length > 0 && <span className="basis-full pl-6 text-xs font-semibold sm:shrink-0 sm:basis-auto sm:pl-0">{tag.join(', ')}</span>}
                  </div>
                );
              })}
            </div>

            {(cur.explanation || cur.explanation_image_url) && (
              <div className="mt-5 rounded-xl border border-rule bg-subtle p-4 text-sm text-ink">
                <p className="font-semibold">Pembahasan</p>
                {cur.explanation && <p className="mt-1 whitespace-pre-wrap leading-relaxed">{cur.explanation}</p>}
                {cur.explanation_image_url && <img src={cur.explanation_image_url} alt="Gambar pembahasan" width={640} height={320} className="mt-2 h-auto max-h-80 w-auto max-w-full rounded-xl border border-rule" />}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-rule pt-4">
              <button type="button" className="btn-o" disabled={curN === 0} onClick={() => ke(curN - 1)}>Sebelumnya</button>
              <button type="button" className="btn" disabled={curN === questions.length - 1} onClick={() => ke(curN + 1)}>Berikutnya</button>
            </div>
          </article>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/riwayat" className="btn">Lihat semua riwayat</Link>
        <Link href="/dashboard" className="btn-o">Kembali ke dashboard</Link>
      </div>
    </>
  );
}
