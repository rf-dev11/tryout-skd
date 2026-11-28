'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { SKD } from '@/lib/config';
import { Sk, LoadError } from '@/components/Skeleton';

const tgl = (s) => new Date(s).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const FILTER = [['semua', 'Semua'], ['tryout', 'Tryout'], ['latihan', 'Latihan']];

export default function Riwayat() {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [f, setF] = useState('semua');

  const load = () => {
    setError('');
    api('/api/riwayat').then(setList).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  if (error) return <LoadError message={error} onRetry={load} />;
  if (!list) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Sk className="h-9 w-48" />
        <div className="grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((i) => <Sk key={i} className="h-24 !rounded-2xl" />)}</div>
        {[0, 1, 2].map((i) => <Sk key={i} className="h-28 !rounded-2xl" />)}
      </div>
    );
  }

  const uji = list.filter((a) => a.mode === 'tryout');
  const tampil = list.filter((a) => f === 'semua' || a.mode === f);
  const terbaik = uji.length ? Math.max(...uji.map((a) => a.score_total)) : null;

  return (
    <>
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Riwayat nilai</h1>
      <p className="mt-1 text-sm text-muted">Semua tryout dan latihan yang sudah kamu selesaikan. Buka kembali untuk melihat pembahasan.</p>

      {list.length === 0 ? (
        <div className="card mt-6">
          <p className="font-semibold text-ink">Belum ada riwayat.</p>
          <p className="mt-1 text-sm text-muted">Nilai muncul di sini setelah kamu menyelesaikan tryout atau latihan.</p>
          <Link href="/dashboard" className="btn mt-4">Mulai dari dashboard</Link>
        </div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {[
              ['Selesai dikerjakan', list.length],
              ['Nilai tryout tertinggi', terbaik ?? '-'],
              ['Nilai tryout terakhir', uji[0]?.score_total ?? '-'],
            ].map(([label, val]) => (
              <div key={label} className="card !p-4 sm:!p-5">
                <p className="text-xs font-medium text-muted">{label}</p>
                <p className="tnum mt-1 font-display text-3xl font-bold text-ink sm:text-4xl">{val}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {FILTER.map(([k, label]) => (
              <button key={k} type="button" className={f === k ? 'btn' : 'btn-o'} onClick={() => setF(k)}>{label}</button>
            ))}
          </div>

          <ul className="mt-4 space-y-3">
            {tampil.length === 0 && <li className="text-sm text-muted">Belum ada riwayat untuk pilihan ini.</li>}
            {tampil.map((a) => {
              const skor = { TWK: a.score_twk, TIU: a.score_tiu, TKP: a.score_tkp };
              const kats = (a.kategori || Object.keys(SKD.kategori)).filter((k) => SKD.kategori[k]);
              const lolos = kats.length > 0 && kats.every((k) => skor[k] >= SKD.kategori[k].ambang);
              return (
                <li key={a.id} className="card !p-4 sm:!p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-muted">
                        {a.mode === 'latihan' ? `Latihan ${a.subtes}` : 'Tryout'}, {tgl(a.finished_at)}
                      </p>
                      <p className="mt-0.5 font-semibold leading-snug text-ink">{a.title}</p>
                      {a.paket && <p className="truncate text-sm text-muted">{a.paket}</p>}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="tnum font-display text-3xl font-bold leading-none text-ink">{a.score_total}</p>
                      <p className="mt-1 text-xs text-muted">{a.mode === 'latihan' ? 'skor' : 'total'}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3">
                    <div className="tnum flex flex-wrap gap-1.5 text-xs font-semibold">
                      {a.mode === 'tryout' && kats.map((k) => {
                        const ok = skor[k] >= SKD.kategori[k].ambang;
                        return (
                          <span key={k} className={`rounded-md border px-2 py-0.5 ${ok ? 'border-frame bg-frame text-white' : 'border-rule bg-subtle text-ink'}`}>
                            {k} {skor[k]}
                          </span>
                        );
                      })}
                      {a.mode === 'tryout' && lolos && (
                        <span className="rounded-md border border-forestEdge bg-forestSoft px-2 py-0.5 text-forest">Memenuhi ambang batas</span>
                      )}
                    </div>
                    <Link href={`/hasil/${a.id}`} className="btn-o w-full sm:w-auto">Nilai dan pembahasan</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
