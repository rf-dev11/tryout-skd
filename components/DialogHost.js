'use client';
import { useEffect, useRef, useState } from 'react';
import { subscribe } from '@/lib/dialog';

const TONE = {
  error: { bg: 'bg-crimsonSoft border-crimsonEdge text-crimson', label: 'Gagal', icon: <path d="M12 8v5M12 16.5v.01" /> },
  success: { bg: 'bg-forestSoft border-forestEdge text-forest', label: 'Berhasil', icon: <path d="M6 12.5l4 4 8-9" /> },
  warn: { bg: 'bg-amberSoft border-amberEdge text-amber', label: 'Perhatian', icon: <path d="M12 8v5M12 16.5v.01" /> },
  info: { bg: 'bg-subtle border-edge text-ink', label: 'Info', icon: <path d="M12 11v5M12 7.5v.01" /> },
};

function Glyph({ children, className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}

export default function DialogHost() {
  const [toasts, setToasts] = useState([]);
  const [modal, setModal] = useState(null);
  const [text, setText] = useState('');
  const queue = useRef([]);
  const current = useRef(null);
  const seq = useRef(0);
  const formRef = useRef(null);
  const prevFocus = useRef(null);

  const closeToast = (id) => setToasts((t) => t.filter((x) => x.id !== id));

  const next = () => {
    const n = queue.current.shift() || null;
    current.current = n;
    setText('');
    setModal(n);
    if (!n && prevFocus.current && typeof prevFocus.current.focus === 'function') {
      const target = prevFocus.current;
      prevFocus.current = null;
      requestAnimationFrame(() => target.focus());
    }
  };
  const close = (value) => {
    if (current.current) current.current.resolve(value);
    next();
  };

  useEffect(
    () =>
      subscribe((e) => {
        if (e.kind === 'toast') {
          const id = ++seq.current;
          setToasts((t) => [...t.slice(-3), { id, message: e.message, type: TONE[e.type] ? e.type : 'info' }]);
          setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), e.type === 'error' ? 7000 : 4500);
          return;
        }
        if (current.current) {
          queue.current.push(e);
        } else {
          prevFocus.current = document.activeElement;
          current.current = e;
          setModal(e);
        }
      }),
    []
  );

  useEffect(() => {
    if (!modal) return;
    const onKey = (ev) => {
      if (ev.key === 'Escape') {
        close(modal.kind === 'prompt' ? null : false);
        return;
      }
      if (ev.key === 'Tab' && formRef.current) {
        const nodes = [...formRef.current.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])')];
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (ev.shiftKey && document.activeElement === first) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && document.activeElement === last) {
          ev.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal]);

  const isPrompt = modal?.kind === 'prompt';
  const o = modal?.opts || {};

  return (
    <>
      <div className="pointer-events-none fixed inset-x-3 top-3 z-[100] flex flex-col gap-2 sm:left-auto sm:right-5 sm:top-5 sm:w-[24rem]">
        {toasts.map((t) => {
          const tone = TONE[t.type];
          return (
            <div key={t.id} role={t.type === 'error' ? 'alert' : 'status'} className="toast-in pointer-events-auto flex items-start gap-3 rounded-xl border border-rule bg-white p-3 pr-2 shadow-[0_14px_30px_-14px_rgba(23,32,51,0.22)]">
              <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${tone.bg}`}>
                <Glyph>{tone.icon}</Glyph>
              </span>
              <div className="min-w-0 flex-1 py-0.5">
                <p className="text-sm font-semibold text-ink">{tone.label}</p>
                <p className="mt-0.5 break-words text-sm text-muted">{t.message}</p>
              </div>
              <button type="button" onClick={() => closeToast(t.id)} aria-label="Tutup notifikasi" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-subtle hover:text-ink">
                <Glyph className="h-4 w-4"><path d="M6 6l12 12M18 6L6 18" /></Glyph>
              </button>
            </div>
          );
        })}
      </div>

      {modal && (
        <div className="fade-in fixed inset-0 z-[110] flex items-end justify-center bg-frame/50 p-4 sm:items-center" onClick={() => close(isPrompt ? null : false)}>
          <form
            ref={formRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            aria-describedby="dialog-desc"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (isPrompt) {
                if (text.trim()) close(text.trim());
              } else close(true);
            }}
            className="pop-in w-full max-w-sm rounded-2xl border border-rule bg-white p-6 shadow-xl"
          >
            <span className={`flex h-10 w-10 items-center justify-center rounded-lg border ${o.danger ? 'border-crimsonEdge bg-crimsonSoft text-crimson' : isPrompt ? 'border-edge bg-subtle text-ink' : 'border-amberEdge bg-amberSoft text-amber'}`}>
              <Glyph className="h-5 w-5">{isPrompt ? <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" /> : <path d="M12 8v5M12 16.5v.01" />}</Glyph>
            </span>
            <h2 id="dialog-title" className="mt-4 font-display text-2xl font-bold text-ink">{o.title || (isPrompt ? 'Isi dulu' : o.danger ? 'Yakin ingin menghapus?' : 'Konfirmasi')}</h2>
            <p id="dialog-desc" className="mt-1.5 whitespace-pre-wrap text-sm text-muted">{modal.message}</p>
            {isPrompt && (
              <input autoFocus className="input mt-4" value={text} placeholder={o.placeholder || ''} onChange={(e) => setText(e.target.value)} />
            )}
            <div className="mt-6 grid grid-cols-2 gap-2">
              <button type="button" className="btn-o" onClick={() => close(isPrompt ? null : false)}>{o.cancelText || 'Batal'}</button>
              <button
                autoFocus={!isPrompt}
                className={`btn ${o.danger ? '!border-crimson !bg-crimson hover:!bg-[#7f1d1d]' : ''}`}
                disabled={isPrompt && !text.trim()}
              >
                {o.okText || (isPrompt ? 'Simpan' : o.danger ? 'Ya, hapus' : 'Ya')}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
