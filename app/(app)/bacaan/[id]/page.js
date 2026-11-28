'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { Sk, LoadError } from '@/components/Skeleton';

export default function Bacaan() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    setD(null);
    api(`/api/bacaan/${id}`).then(setD).catch((e) => setError(e.message));
  };
  useEffect(load, [id]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [id]);

  if (error) return <LoadError message={error} onRetry={load} />;
  if (!d) return <div className="space-y-4" aria-busy="true"><Sk className="h-9 w-2/3" /><Sk className="h-64 !rounded-2xl" /></div>;

  const { material: m, paket, siblings } = d;
  const n = siblings.findIndex((x) => x.id === m.id);
  const prev = n > 0 ? siblings[n - 1] : null;
  const next = n >= 0 && n < siblings.length - 1 ? siblings[n + 1] : null;

  return (
    <>
      <Link href="/dashboard" className="text-sm font-semibold text-cobalt underline-offset-4 hover:underline">Kembali ke dashboard</Link>
      <p className="mt-3 text-xs font-medium uppercase tracking-wide text-muted">{paket}</p>
      <h1 className="mt-1 font-serif text-3xl font-medium leading-tight tracking-tight text-ink sm:text-4xl">{m.title}</h1>

      <article className="card mt-5 max-w-3xl">
        {m.image_url && <img src={m.image_url} alt={m.title} width={800} height={450} className="mb-5 h-auto max-h-96 w-auto max-w-full rounded-xl border border-rule" />}
        {m.body && <div className="whitespace-pre-wrap text-base leading-[1.75] text-ink">{m.body}</div>}
        {m.link_url && (
          <a href={m.link_url} target="_blank" rel="noreferrer" className="btn mt-5">Buka berkas bacaan</a>
        )}
        {!m.body && !m.link_url && !m.image_url && <p className="text-sm text-muted">Isi bacaan belum ditambahkan.</p>}
      </article>

      {(prev || next) && (
        <div className="mt-4 grid max-w-3xl grid-cols-1 gap-2 sm:grid-cols-2">
          {prev ? <Link href={`/bacaan/${prev.id}`} className="btn-o !justify-start text-left">Sebelumnya: {prev.title}</Link> : <span className="hidden sm:block" />}
          {next ? <Link href={`/bacaan/${next.id}`} className="btn !justify-end text-right">Berikutnya: {next.title}</Link> : <span className="hidden sm:block" />}
        </div>
      )}
    </>
  );
}
