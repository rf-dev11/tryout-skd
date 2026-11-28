'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { SKD, TOPIK } from '@/lib/config';
import { useCached, invalidateCache } from '@/lib/cache';
import ImageInput from '@/components/ImageInput';
import ImportExcel from '@/components/ImportExcel';
import { toast, confirmBox } from '@/lib/dialog';

const LABELS = ['A', 'B', 'C', 'D', 'E'];
const blank = (category = 'TWK') => ({
  id: null, category, topic: '', position: null, body: '', image_url: '', explanation: '', explanation_image_url: '',
  options: LABELS.map((label) => ({ label, body: '', image_url: '', points: 0 })),
});

export default function Soal() {
  const { id } = useParams();
  const { data: bundle, reload } = useCached(
    `admin:soal:${id}`,
    async () => {
      const [qs, ts, cs] = await Promise.all([api(`/api/admin/soal?tryout_id=${id}`), api('/api/admin/crud/tryouts'), api('/api/admin/crud/classes')]);
      const tryout = ts.find((x) => x.id === id) || null;
      const paket = cs.find((c) => c.id === tryout?.class_id) || null;
      return { qs, tryout, paket };
    },
    { ttl: 60000, onError: (e) => toast(e.message, 'error') }
  );
  const qs = bundle?.qs || [];
  const tryout = bundle?.tryout || null;
  const paket = bundle?.paket || null;
  const [f, setF] = useState(blank());
  const [saving, setSaving] = useState(false);

  const load = async () => {
    invalidateCache('public:paket');
    await reload({ silent: true });
  };

  // Paket topik hanya boleh berisi satu subtes.
  const only = paket?.package_type === 'topik' ? paket.topic_subtes : null;
  const cats = Object.keys(SKD.kategori).filter((k) => !only || k === only);
  useEffect(() => { if (only) setF((s) => (s.id || s.category === only ? s : blank(only))); }, [only]);

  const tkp = f.category === 'TKP';
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const setOpt = (n, k, v) => setF((s) => ({ ...s, options: s.options.map((o, j) => (j === n ? { ...o, [k]: v } : o)) }));
  const setKey = (n) => setF((s) => ({ ...s, options: s.options.map((o, j) => ({ ...o, points: j === n ? 5 : 0 })) }));
  const setCategory = (category) =>
    setF((s) => ({ ...s, category, topic: '', options: s.options.map((o) => ({ ...o, points: 0 })) }));

  const edit = (q) => {
    setF({
      id: q.id, category: q.category, topic: q.topic || '', position: q.position,
      body: q.body || '', image_url: q.image_url || '',
      explanation: q.explanation || '', explanation_image_url: q.explanation_image_url || '',
      options: LABELS.map((label) => {
        const o = q.options.find((x) => x.label === label);
        return o ? { label, body: o.body || '', image_url: o.image_url || '', points: o.points } : { label, body: '', image_url: '', points: 0 };
      }),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const save = async () => {
    const filled = f.options.filter((o) => o.body || o.image_url);
    if (!f.body && !f.image_url) return toast('Isi teks atau gambar soal.', 'warn');
    if (filled.length < 2) return toast('Minimal 2 pilihan jawaban.', 'warn');
    if (tkp && filled.some((o) => o.points < 1 || o.points > 5)) return toast('Poin TKP tiap pilihan harus 1 sampai 5.', 'warn');
    if (!tkp && filled.filter((o) => o.points === 5).length !== 1) return toast('Pilih satu kunci jawaban.', 'warn');
    if (f.id && !(await confirmBox('Perubahan soal ini langsung berlaku untuk peserta berikutnya. Nilai yang sudah tersimpan tidak dihitung ulang.', { title: 'Simpan perubahan soal?', okText: 'Ya, simpan' }))) return;
    setSaving(true);
    try {
      const inCat = qs.filter((q) => q.category === f.category);
      const position = f.position ?? Math.max(0, ...inCat.map((q) => q.position)) + 1;
      await api('/api/admin/soal', { method: 'POST', body: { ...f, tryout_id: id, position } });
      setF(blank(f.category));
      await load();
    } catch (e) {
      toast(e.message, 'error');
    }
    setSaving(false);
  };

  const hapus = async (q) => {
    if (!(await confirmBox('Hapus soal ini?', { danger: true }))) return;
    try { await api(`/api/admin/soal?id=${q.id}`, { method: 'DELETE' }); await load(); } catch (e) { toast(e.message, 'error'); }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin" className="text-sm font-semibold text-brand underline-offset-4 hover:underline">Kembali ke paket</Link>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">{tryout?.title || 'Soal'}</h1>
        <div className="mt-3 flex flex-wrap gap-2.5 text-sm">
          {Object.entries(SKD.kategori).filter(([k]) => cats.includes(k)).map(([k, v]) => {
            const n = qs.filter((q) => q.category === k).length;
            const target = tryout?.kind !== 'latihan' && !only;
            return (
              <span key={k} className={`tnum rounded-lg border px-3.5 py-1 font-medium ${target && n >= v.jumlah ? 'border-frame bg-frame text-white' : 'border-rule bg-white text-ink'}`}>
                {k} {n}{target ? ` dari ${v.jumlah}` : ' soal'}
              </span>
            );
          })}
        </div>
      </div>

      <ImportExcel tryoutId={id} only={only} onDone={load} />

      <section className="card space-y-4">
        <h2 className="font-display text-xl font-bold text-ink">{f.id ? 'Ubah soal' : 'Soal baru'}</h2>
        <div className="sm:w-64">
          <label className="label">Kategori</label>
          <select className="input" value={f.category} onChange={(e) => setCategory(e.target.value)}>
            {Object.entries(SKD.kategori).filter(([k]) => cats.includes(k)).map(([k, v]) => <option key={k} value={k}>{k}, {v.nama}</option>)}
          </select>
        </div>

        <div className="sm:w-64">
          <label className="label">Topik (untuk analisis hasil)</label>
          <select className="input" value={f.topic} onChange={(e) => set('topic', e.target.value)}>
            <option value="">Tanpa topik</option>
            {TOPIK[f.category].map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div>
          <label className="label">Teks soal</label>
          <textarea className="input min-h-24" value={f.body} onChange={(e) => set('body', e.target.value)} />
          <ImageInput value={f.image_url} onChange={(v) => set('image_url', v)} />
        </div>

        <div className="space-y-3">
          <p className="label">{tkp ? 'Pilihan jawaban dan poin (1 sampai 5)' : 'Pilihan jawaban dan kunci'}</p>
          {f.options.map((o, n) => (
            <div key={o.label} className="rounded-xl border border-rule bg-paper p-3">
              <div className="flex flex-wrap items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-edge bg-white font-bold text-ink">{o.label}</span>
                <div className="min-w-0 flex-1 basis-[12rem]">
                  <input className="input" placeholder={`Teks pilihan ${o.label} (boleh kosong jika pakai gambar)`} value={o.body} onChange={(e) => setOpt(n, 'body', e.target.value)} />
                  <ImageInput value={o.image_url} onChange={(v) => setOpt(n, 'image_url', v)} />
                </div>
                <div className="w-full pl-11 sm:w-auto sm:pl-0">
                {tkp ? (
                  <select className="input !w-24" value={o.points} onChange={(e) => setOpt(n, 'points', Number(e.target.value))}>
                    <option value={0}>Poin</option>
                    {[1, 2, 3, 4, 5].map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                ) : (
                  <label className="flex min-h-10 items-center gap-2 text-sm text-ink">
                    <input type="radio" name="kunci" className="h-4 w-4 accent-brand" checked={o.points === 5} onChange={() => setKey(n)} />
                    Kunci
                  </label>
                )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div>
          <label className="label">Pembahasan (opsional)</label>
          <textarea className="input min-h-20" value={f.explanation} onChange={(e) => set('explanation', e.target.value)} />
          <ImageInput value={f.explanation_image_url} onChange={(v) => set('explanation_image_url', v)} />
        </div>

        <div className="flex gap-3">
          <button type="button" className="btn" disabled={saving} onClick={save}>{saving ? 'Menyimpan…' : f.id ? 'Simpan perubahan' : 'Simpan soal'}</button>
          {f.id && <button type="button" className="btn-o" onClick={() => setF(blank(f.category))}>Batal ubah</button>}
        </div>
      </section>

      {Object.keys(SKD.kategori).map((k) => {
        const list = qs.filter((q) => q.category === k);
        if (!list.length) return null;
        return (
          <section key={k} className="card">
            <h2 className="font-display text-xl font-bold text-ink">{k} ({list.length})</h2>
            <div className="mt-2 divide-y divide-rule border-t border-rule">
              {list.map((q, n) => (
                <div key={q.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <p className="min-w-0 flex-1 truncate text-ink">
                    <span className="tnum mr-2 font-semibold">{n + 1}</span>
                    {(q.body || '').slice(0, 100)}{q.image_url && ' (ada gambar)'}
                    {q.topic && <span className="ml-2 rounded-md border border-rule bg-subtle px-1.5 py-0.5 text-xs text-ink">{q.topic}</span>}
                  </p>
                  <button type="button" className="btn-o !py-1" onClick={() => edit(q)}>Ubah</button>
                  <button type="button" className="btn-o !py-1" onClick={() => hapus(q)}>Hapus</button>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
