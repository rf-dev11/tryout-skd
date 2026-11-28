'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useCached, invalidateCache } from '@/lib/cache';
import { toast, confirmBox } from '@/lib/dialog';
import { Sk } from '@/components/Skeleton';

const crud = (method, body, qs = '') => api(`/api/admin/crud/instansi${qs}`, { method, body });

export default function AdminInstansi() {
  const { data, reload } = useCached(
    'admin:crud:instansi',
    () => crud('GET'),
    { ttl: 120000, onError: (e) => toast(e.message, 'error') }
  );
  const list = data ?? null;
  const [text, setText] = useState('');

  const act = async (fn) => {
    try {
      await fn();
      invalidateCache('student:profil');
      await reload({ silent: true });
    } catch (e) { toast(e.message, 'error'); }
  };

  const tambah = () =>
    act(async () => {
      const names = [...new Set(text.split('\n').map((x) => x.trim()).filter(Boolean))];
      const ada = new Set((list || []).map((i) => i.name.toLowerCase()));
      const baru = names.filter((n) => !ada.has(n.toLowerCase()));
      if (baru.length) await crud('POST', baru.map((name) => ({ name })));
      setText('');
    });

  return (
    <div className="space-y-6">
      <section className="card">
        <h1 className="font-display text-2xl font-bold text-ink">Tambah instansi</h1>
        <p className="mt-1 text-sm text-muted">Satu instansi per baris. Daftar ini yang muncul di profil peserta dan filter ranking.</p>
        <textarea className="input mt-3 min-h-28" placeholder={'Kementerian Keuangan\nKementerian Hukum\nPemerintah Kabupaten Pidie Jaya'} value={text} onChange={(e) => setText(e.target.value)} />
        <button type="button" className="btn mt-3" disabled={!text.trim()} onClick={tambah}>Tambah</button>
      </section>

      <section className="card">
        <h2 className="font-display text-xl font-bold text-ink">Daftar instansi ({list?.length ?? 0})</h2>
        {list === null && <Sk className="mt-3 h-16" />}
        {list?.length === 0 && <p className="mt-2 text-sm text-muted">Belum ada instansi.</p>}
        <div className="mt-2 divide-y divide-rule border-t border-rule">
          {list?.map((i) => (
            <div key={i.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className="text-ink">{i.name}</span>
              <button
                type="button"
                className="btn-o !py-1"
                onClick={async () => (await confirmBox(`Hapus ${i.name}? Pilihan peserta untuk instansi ini jadi kosong.`, { danger: true })) && act(() => crud('DELETE', undefined, `?id=${i.id}`))}
              >
                Hapus
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
