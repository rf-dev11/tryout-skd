'use client';
import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import BrandMark from '@/components/BrandMark';

export default function LupaPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) setError('Gagal mengirim email. Coba lagi beberapa saat atau minta admin lewat WhatsApp.');
    else setSent(true);
    setBusy(false);
  };

  return (
    <div className="auth-wrap">
      <div className="auth-frame">
        <form onSubmit={submit} className="auth-panel">
          <div className="border-b border-rule pb-4">
            <BrandMark compact />
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Lupa password</h1>
          {sent ? (
            <p className="rounded-xl border border-forestEdge bg-forestSoft p-3.5 text-sm font-medium text-forest">
              Jika email terdaftar, tautan untuk membuat password baru sudah dikirim. Cek kotak masuk dan folder spam.
            </p>
          ) : (
            <>
              <div>
                <label className="label" htmlFor="reset-email">Email akun</label>
                <input id="reset-email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              {error && <p className="rounded-xl border border-crimsonEdge bg-crimsonSoft p-3 text-sm font-medium text-crimson">{error}</p>}
              <button className="btn w-full" disabled={busy}>{busy ? 'Mengirim…' : 'Kirim tautan reset'}</button>
              <p className="text-xs text-muted">Email tidak aktif? Minta admin mengganti passwordmu lewat WhatsApp.</p>
            </>
          )}
          <Link href="/login" className="block text-sm font-semibold text-brand underline-offset-4 hover:underline">Kembali ke halaman masuk</Link>
        </form>
      </div>
    </div>
  );
}
