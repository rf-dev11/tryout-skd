'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { paketLabel } from '@/lib/config';
import { useCached } from '@/lib/cache';
import { watchOnlineStudents } from '@/lib/presence';
import { toast, confirmBox, promptBox } from '@/lib/dialog';
import { Sk } from '@/components/Skeleton';

const blank = { full_name: '', email: '', password: '', class_ids: [] };
const tgl = (s) => (s ? new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const tglJam = (s) => (s ? new Date(s).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');

function statusBadge(s) {
  const count = s.enrollments?.length || 0;
  if (count > 0) {
    return {
      label: `${count} paket aktif`,
      cls: 'border-forestEdge bg-forestSoft text-forest',
    };
  }
  const orders = s.orders || [];
  if (orders.some((o) => o.status === 'pending')) {
    return {
      label: 'Pesanan menunggu verifikasi',
      cls: 'border-amberEdge bg-amberSoft text-amber',
    };
  }
  if (orders.some((o) => o.status === 'rejected')) {
    return {
      label: 'Pesanan ditolak',
      cls: 'border-crimsonEdge bg-crimsonSoft text-crimson',
    };
  }
  return {
    label: 'Belum beli paket',
    cls: 'border-rule bg-subtle text-muted',
  };
}

function onlineDetail(presence, activeAttempt) {
  if (!presence) return null;
  if (presence.page === 'tryout') return presence.title ? `Sedang tryout: ${presence.title}` : 'Sedang tryout';
  if (presence.page === 'latihan') return presence.title ? `Sedang latihan: ${presence.title}` : 'Sedang latihan';
  if (activeAttempt?.mode === 'tryout') return 'Sedang login';
  return 'Sedang login';
}

export default function AdminSiswa() {
  const {
    data: studentsData,
    reload: reloadStudents,
    mutate: mutateStudents,
  } = useCached('admin:siswa', () => api('/api/admin/siswa'), {
    ttl: 45000,
    onError: (e) => toast(e.message, 'error'),
  });
  const {
    data: classesData,
    reload: reloadClasses,
  } = useCached('admin:crud:classes', () => api('/api/admin/crud/classes'), { ttl: 60000 });

  const students = studentsData ?? null;
  const classes = classesData || [];

  const [online, setOnline] = useState({});
  const [tab, setTab] = useState('siswa');
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [query, setQuery] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [f, setF] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [pending, setPending] = useState({});

  useEffect(() => watchOnlineStudents(setOnline), []);

  const load = async () => {
    setReloading(true);
    try {
      await Promise.all([reloadStudents({ silent: true }), reloadClasses({ silent: true })]);
    } finally {
      setReloading(false);
    }
  };

  const act = async (fn) => {
    try { await fn(); await load(); } catch (e) { toast(e.message, 'error'); }
  };

  const toggleNew = (id) =>
    setF((s) => ({ ...s, class_ids: s.class_ids.includes(id) ? s.class_ids.filter((x) => x !== id) : [...s.class_ids, id] }));

  const create = async (e) => {
    e.preventDefault();
    const n = f.class_ids.length;
    const ok = await confirmBox(
      `Buat akun untuk ${f.full_name} (${f.email}) dengan ${n ? `akses ${n} paket` : 'belum ada akses paket'}? Email dan password ini perlu kamu kirim ke siswa.`,
      { title: 'Buat akun manual?', okText: 'Ya, buat akun' }
    );
    if (!ok) return;
    setBusy(true);
    await act(async () => {
      await api('/api/admin/siswa', { method: 'POST', body: f });
      setF(blank);
      setShowCreate(false);
      toast(n ? 'Akun siswa dibuat dan paket aktif.' : 'Akun pendaftar dibuat.', 'success');
    });
    setBusy(false);
  };

  const toggleAkses = async (s, c, on) => {
    const key = `${s.id}:${c.id}`;
    if (pending[key]) return;
    const ok = await confirmBox(
      on
        ? `Beri akses paket "${c.title}" kepada ${s.full_name}?`
        : `Cabut akses paket "${c.title}" dari ${s.full_name}? Riwayat nilainya tetap tersimpan.`,
      { title: on ? 'Beri akses paket?' : 'Cabut akses paket?', okText: on ? 'Ya, beri akses' : 'Ya, cabut akses', danger: !on }
    );
    if (!ok) return;
    setPending((p) => ({ ...p, [key]: true }));
    try {
      const r = await api('/api/admin/siswa', { method: 'PATCH', body: { user_id: s.id, class_id: c.id, on } });
      mutateStudents((list) => (list || []).map((x) => (x.id === s.id ? { ...x, enrollments: r.class_ids.map((class_id) => ({ class_id })) } : x)));
      toast(on ? `Akses "${c.title}" diberikan.` : `Akses "${c.title}" dicabut.`, 'success');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setPending((p) => { const n = { ...p }; delete n[key]; return n; });
    }
  };

  const all = students || [];
  const siswaList = all.filter((s) => (s.enrollments?.length || 0) > 0);
  const pendaftarList = all.filter((s) => (s.enrollments?.length || 0) === 0);
  const pendingBuyerCount = pendaftarList.filter((s) => (s.orders || []).some((o) => o.status === 'pending')).length;
  const onlineCount = all.filter((s) => !!online[s.id]).length;

  const baseList = tab === 'siswa' ? siswaList : tab === 'pendaftar' ? pendaftarList : all;
  const filteredOnline = onlyOnline ? baseList.filter((s) => !!online[s.id]) : baseList;
  const q = query.trim().toLowerCase();
  const shown = q
    ? filteredOnline.filter((s) => `${s.full_name || ''} ${s.email || ''} ${s.instansi?.name || ''}`.toLowerCase().includes(q))
    : filteredOnline;

  const emptyMessage = () => {
    if (onlyOnline && onlineCount === 0) return 'Belum ada siswa yang sedang aktif membuka aplikasi saat ini.';
    if (onlyOnline) return 'Tidak ada siswa yang sedang login pada kategori ini.';
    if (q) return `Tidak ada akun yang cocok dengan pencarian "${query.trim()}".`;
    if (tab === 'siswa') return 'Belum ada siswa dengan paket aktif. Cek tab Pendaftar jika ada akun baru yang ingin diberi akses.';
    if (tab === 'pendaftar') return 'Semua akun yang terdaftar sudah memiliki paket aktif.';
    return 'Belum ada akun peserta.';
  };

  return (
    <div className="space-y-6">
      <section className="card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">Siswa &amp; Akun terdaftar</h1>
            <p className="mt-1 text-sm text-muted">
              <strong className="font-semibold text-ink">Siswa</strong> sudah memiliki paket aktif;{' '}
              <strong className="font-semibold text-ink">Pendaftar</strong> baru membuat akun dan belum membeli paket.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={showCreate ? 'btn-ink' : 'btn'} onClick={() => setShowCreate((v) => !v)}>
              {showCreate ? 'Tutup form manual' : '+ Buat akun manual'}
            </button>
            <button type="button" className="btn-o" disabled={reloading} onClick={() => load().catch((e) => toast(e.message, 'error'))}>
              {reloading ? 'Memuat…' : 'Muat ulang'}
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setTab('siswa')}
            className={`rounded-xl border p-3.5 text-left transition ${
              tab === 'siswa' ? 'border-brand bg-brandSoft/50' : 'border-rule bg-subtle hover:border-edge'
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Siswa (sudah beli paket)</p>
            <p className="tnum mt-1 font-display text-2xl font-extrabold text-ink">{siswaList.length}</p>
          </button>
          <button
            type="button"
            onClick={() => setTab('pendaftar')}
            className={`rounded-xl border p-3.5 text-left transition ${
              tab === 'pendaftar' ? 'border-brand bg-brandSoft/50' : 'border-rule bg-subtle hover:border-edge'
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Pendaftar (belum punya paket)</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="tnum font-display text-2xl font-extrabold text-ink">{pendaftarList.length}</span>
              {pendingBuyerCount > 0 && (
                <span className="text-xs font-semibold text-amber">{pendingBuyerCount} menunggu verifikasi</span>
              )}
            </div>
          </button>
          <button
            type="button"
            onClick={() => setTab('semua')}
            className={`rounded-xl border p-3.5 text-left transition ${
              tab === 'semua' ? 'border-brand bg-brandSoft/50' : 'border-rule bg-subtle hover:border-edge'
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Semua akun terdaftar</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="tnum font-display text-2xl font-extrabold text-ink">{all.length}</span>
              {onlineCount > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest">
                  <span className="h-2 w-2 rounded-full bg-forestEdge" aria-hidden="true" />
                  {onlineCount} sedang login
                </span>
              )}
            </div>
          </button>
        </div>
      </section>

      {showCreate && (
        <form onSubmit={create} className="card space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">Buat akun manual</h2>
            <p className="mt-1 text-sm text-muted">Peserta baru bisa daftar sendiri lewat Google. Gunakan form ini hanya jika ingin membuatkan akun email dan password secara manual.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className="label">Nama lengkap</label><input className="input" required value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></div>
            <div><label className="label">Email</label><input className="input" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
            <div><label className="label">Password</label><input className="input" required minLength={6} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
          </div>
          <div>
            <p className="label">Akses paket (opsional)</p>
            <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm">
              {classes.length === 0 && <span className="text-muted">Belum ada paket.</span>}
              {classes.map((c) => (
                <label key={c.id} className="flex min-h-9 items-center gap-2 text-ink">
                  <input type="checkbox" className="h-4 w-4 accent-brand" checked={f.class_ids.includes(c.id)} onChange={() => toggleNew(c.id)} />
                  {c.title}
                  <span className="text-xs text-muted">{paketLabel(c)}</span>
                </label>
              ))}
            </div>
          </div>
          <button className="btn" disabled={busy}>{busy ? 'Membuat…' : 'Buat akun'}</button>
        </form>
      )}

      <section className="card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">
              {tab === 'siswa' && `Daftar Siswa (${shown.length})`}
              {tab === 'pendaftar' && `Daftar Pendaftar (${shown.length})`}
              {tab === 'semua' && `Semua Akun (${shown.length})`}
            </h2>
            {tab === 'pendaftar' && pendaftarList.length > 0 && (
              <p className="mt-1 text-xs text-muted">
                Centang salah satu paket di bawah akun untuk memberi akses manual; akun otomatis pindah ke tab <strong className="text-ink">Siswa</strong>.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyOnline((v) => !v)}
              aria-pressed={onlyOnline}
              className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                onlyOnline ? 'border-forestEdge bg-forestSoft text-forest' : 'border-edge bg-white text-ink hover:bg-subtle'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${onlineCount > 0 ? 'bg-forestEdge' : 'bg-edge'}`} aria-hidden="true" />
              Sedang login ({onlineCount})
            </button>
            <input
              type="search"
              className="input sm:w-64"
              placeholder="Cari nama, email, atau instansi…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {students === null && <Sk className="mt-4 h-24" />}
        {students !== null && shown.length === 0 && <p className="mt-4 text-sm text-muted">{emptyMessage()}</p>}

        {students !== null && shown.length > 0 && (
          <div className="mt-4 divide-y divide-rule border-t border-rule">
            {shown.map((s) => {
              const has = (s.enrollments || []).map((e) => e.class_id);
              const badge = statusBadge(s);
              const liveText = onlineDetail(online[s.id], s.active_attempt);
              return (
                <div key={s.id} className="py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-ink">{s.full_name}</p>
                        {liveText && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-forestEdge bg-forestSoft px-2.5 py-0.5 text-xs font-semibold text-forest">
                            <span className="h-2 w-2 rounded-full bg-forestEdge" aria-hidden="true" />
                            {liveText}
                          </span>
                        )}
                        {!liveText && s.active_attempt?.mode === 'tryout' && (
                          <span className="inline-flex items-center rounded-full border border-amberEdge bg-amberSoft px-2.5 py-0.5 text-xs font-semibold text-amber">
                            Sesi tryout berjalan
                          </span>
                        )}
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="mt-0.5 break-all text-sm text-muted">
                        {s.email}
                        {s.instansi ? ` · Tujuan ${s.instansi.name}` : ' · Instansi belum dipilih'}
                        {s.created_at ? ` · Daftar ${tgl(s.created_at)}` : ''}
                        {s.last_sign_in_at ? ` · Login ${tglJam(s.last_sign_in_at)}` : ' · Belum pernah login'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn-o"
                        onClick={async () => {
                          const p = await promptBox(`Password baru untuk ${s.full_name} (minimal 6 karakter):`, { title: 'Ganti password', okText: 'Ganti' });
                          if (p) act(() => api('/api/admin/siswa', { method: 'PATCH', body: { user_id: s.id, password: p } }).then(() => toast('Password diganti.', 'success')));
                        }}
                      >
                        Ganti password
                      </button>
                      <button
                        type="button"
                        className="btn-o"
                        onClick={async () => (await confirmBox(`Hapus akun ${s.full_name}? Riwayat tryoutnya ikut terhapus.`, { danger: true })) && act(() => api(`/api/admin/siswa?id=${s.id}`, { method: 'DELETE' }))}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                    {classes.map((c) => {
                      const key = `${s.id}:${c.id}`;
                      const saving = !!pending[key];
                      const checked = saving ? !has.includes(c.id) : has.includes(c.id);
                      return (
                        <label key={c.id} className={`flex min-h-9 items-center gap-2 text-ink ${saving ? 'opacity-60' : ''}`}>
                          <input
                            type="checkbox" className="h-4 w-4 accent-brand" checked={checked} disabled={saving}
                            onChange={(e) => toggleAkses(s, c, e.target.checked)}
                          />
                          {c.title}
                          {saving && <span className="text-xs text-muted">menyimpan…</span>}
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
