'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useMe } from '@/lib/useMe';
import { useCached } from '@/lib/cache';
import { SKD } from '@/lib/config';
import { toast } from '@/lib/dialog';
import InstansiPicker from '@/components/InstansiPicker';

export default function Ranking() {
  const me = useMe();
  const tryouts = me ? me.classes.flatMap((c) => c.tryouts).filter((t) => t.kind !== 'latihan') : [];
  const [tid, setTid] = useState(() => tryouts[0]?.id || '');
  const [inst, setInst] = useState('');
  const [lastD, setLastD] = useState(null);

  const { data: profilData } = useCached('student:profil', () => api('/api/profil'), { ttl: 120000 });
  const instansi = profilData?.instansi || [];

  useEffect(() => { setTid((cur) => cur || tryouts[0]?.id || ''); }, [me]);

  const rankKey = tid ? `ranking:${tid}:${inst}` : '';
  const { data: rankData, loading } = useCached(
    rankKey,
    () => api(`/api/ranking?tryout_id=${tid}&instansi_id=${inst}`),
    { ttl: 60000, enabled: Boolean(rankKey), onError: (e) => toast(e.message, 'error') }
  );
  useEffect(() => {
    if (rankData) setLastD(rankData);
  }, [rankData]);
  const d = rankData ?? lastD;

  if (!me) return null;
  const nama = instansi.find((i) => i.id === inst)?.name;

  return (
    <>
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Ranking peserta</h1>
      <p className="mt-1 text-sm text-muted">Memakai nilai terbaik tiap peserta. Nilai sama diurutkan dari yang selesai lebih dulu.</p>

      {tryouts.length === 0 ? (
        <p className="card mt-5 text-sm text-muted">Belum ada tryout yang bisa dilihat rankingnya.</p>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="rank-tryout">Tryout</label>
              <select id="rank-tryout" className="input" value={tid} onChange={(e) => setTid(e.target.value)}>
                {tryouts.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="rank-instansi">Instansi tujuan</label>
              <InstansiPicker id="rank-instansi" value={inst} options={instansi} onChange={setInst} emptyLabel="Semua instansi" />
            </div>
          </div>

          {d && (
            <div className={`card mt-5 ${loading ? 'opacity-55' : ''}`}>
              <p className="rounded-xl border border-amberEdge bg-amberSoft px-4 py-3 text-sm font-medium text-amber">
                {d.mine
                  ? `Peringkatmu ${d.mine.rank} dari ${d.jumlah} peserta${nama ? ` yang memilih ${nama}` : ''}.`
                  : `${d.jumlah} peserta${nama ? ` memilih ${nama}` : ''}. Kamu tidak ada di daftar ini.`}
              </p>

              <ul className="mt-4 space-y-2.5 md:hidden">
                {d.list.map((r) => (
                  <li key={r.rank} className={`rounded-xl border p-3.5 ${r.is_me ? 'border-frame bg-frame text-white' : 'border-rule bg-paper text-ink'}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          <span className={`tnum mr-2 inline-flex h-7 min-w-7 items-center justify-center rounded-md border px-1.5 text-xs font-bold ${r.is_me ? 'border-white/30 bg-white text-ink' : 'border-rule bg-white text-ink'}`}>
                            {r.rank}
                          </span>
                          {r.name}{r.is_me && ' (kamu)'}
                        </p>
                        <p className={`mt-0.5 truncate text-xs ${r.is_me ? 'text-slate-300' : 'text-muted'}`}>{r.instansi || '-'}{inst && `, umum ${r.rank_all}`}</p>
                      </div>
                      <p className="tnum shrink-0 font-display text-2xl font-bold">{r.total}</p>
                    </div>
                    <p className={`tnum mt-2 text-xs ${r.is_me ? 'text-slate-300' : 'text-muted'}`}>TWK {r.twk} / TIU {r.tiu} / TKP {r.tkp}</p>
                  </li>
                ))}
                {d.list.length === 0 && <li className="text-sm text-muted">Belum ada peserta yang menyelesaikan tryout ini.</li>}
              </ul>

              <div className="mt-4 hidden overflow-x-auto md:block">
                <table className="tnum w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-ink text-xs font-semibold uppercase tracking-wide text-muted">
                      <th className="py-2.5 pl-3 pr-3">Peringkat</th>
                      <th className="pr-3">Nama</th>
                      <th className="pr-3">Instansi tujuan</th>
                      <th className="pr-3 text-right">TWK</th>
                      <th className="pr-3 text-right">TIU</th>
                      <th className="pr-3 text-right">TKP</th>
                      <th className="pr-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.list.map((r) => (
                      <tr key={r.rank} className={`border-b border-rule ${r.is_me ? 'bg-amberSoft font-semibold text-ink' : 'text-ink'}`}>
                        <td className="py-3 pl-3 pr-3 font-bold">
                          {r.rank}{inst && <span className="ml-1 text-xs font-normal text-muted">(umum {r.rank_all})</span>}
                        </td>
                        <td className="pr-3">{r.name}{r.is_me && ' (kamu)'}</td>
                        <td className="pr-3 text-muted">{r.instansi || '-'}</td>
                        <td className={`pr-3 text-right ${r.twk < SKD.kategori.TWK.ambang ? 'text-muted' : ''}`}>{r.twk}</td>
                        <td className={`pr-3 text-right ${r.tiu < SKD.kategori.TIU.ambang ? 'text-muted' : ''}`}>{r.tiu}</td>
                        <td className={`pr-3 text-right ${r.tkp < SKD.kategori.TKP.ambang ? 'text-muted' : ''}`}>{r.tkp}</td>
                        <td className="pr-3 text-right font-bold">{r.total}</td>
                      </tr>
                    ))}
                    {d.list.length === 0 && (
                      <tr><td colSpan={7} className="py-5 text-muted">Belum ada peserta yang menyelesaikan tryout ini.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-muted">Nilai yang redup berada di bawah ambang batas kategori. Maksimal 100 peserta teratas ditampilkan.</p>
            </div>
          )}
        </>
      )}
    </>
  );
}
