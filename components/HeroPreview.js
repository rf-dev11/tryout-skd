'use client';
import { useState } from 'react';

const OPSI = [
  { label: 'A', text: '16 hari', ok: false },
  { label: 'B', text: '9 hari', ok: true },
  { label: 'C', text: '8 hari', ok: false },
  { label: 'D', text: '6 hari', ok: false },
  { label: 'E', text: '4 hari', ok: false },
];

export default function HeroPreview() {
  const [picked, setPicked] = useState('B');
  const current = OPSI.find((o) => o.label === picked);

  return (
    <div className="sheet overflow-hidden !p-0">
      <div className="flex items-center justify-between gap-3 bg-frame px-5 py-3.5 text-white">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">Simulasi TIU, Soal 12 dari 110</p>
          <p className="text-xs text-slate-300">Klik pilihan di bawah untuk lihat cara penilaiannya</p>
        </div>
        <div className="tnum shrink-0 rounded-lg bg-gold px-3 py-1 text-sm font-bold text-frame">01:39:42</div>
      </div>

      <div className="p-5 sm:p-6">
        <p className="text-base font-medium leading-relaxed text-ink">
          Tiga pekerja menyelesaikan sebuah proyek dalam 12 hari. Berapa hari yang dibutuhkan empat pekerja dengan kecepatan yang sama?
        </p>

        <div className="mt-4 space-y-2">
          {OPSI.map((o) => {
            const selected = picked === o.label;
            return (
              <button
                key={o.label}
                type="button"
                aria-pressed={selected}
                onClick={() => setPicked(o.label)}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left text-sm transition ${
                  selected
                    ? o.ok
                      ? 'border-forestEdge bg-forestSoft font-semibold text-forest'
                      : 'border-crimsonEdge bg-crimsonSoft font-semibold text-crimson'
                    : 'border-rule bg-white text-ink hover:border-frame hover:bg-subtle'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                      selected
                        ? o.ok
                          ? 'border-forestEdge bg-white text-forest'
                          : 'border-crimsonEdge bg-white text-crimson'
                        : 'border-edge bg-subtle text-ink'
                    }`}
                  >
                    {o.label}
                  </span>
                  <span>{o.text}</span>
                </span>
                {selected && (
                  <span className="tnum text-xs font-bold">
                    {o.ok ? '+5 poin' : '0 poin'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-rule bg-subtle px-4 py-3 text-xs leading-relaxed text-ink">
          <span className="font-semibold">
            {current?.ok ? 'Tepat (+5 poin): ' : 'Belum tepat (0 poin): '}
          </span>
          Perbandingan berbalik nilai: 3 pekerja &times; 12 hari = 36 hari-kerja. Untuk 4 pekerja, waktunya 36 / 4 = <strong>9 hari</strong>.
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-frame px-5 py-3 text-xs text-white">
        <span className="text-slate-300">Target nilai aman SKD: <strong className="tnum text-gold">TWK 65 · TIU 80 · TKP 166</strong></span>
        <span className="rounded-md bg-white/15 px-2 py-0.5 font-semibold text-white">Pembahasan langsung terbuka</span>
      </div>
    </div>
  );
}
