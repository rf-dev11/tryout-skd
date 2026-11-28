'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { clearMe, loadMe } from '@/lib/useMe';

function LoginInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const beli = sp.get('beli') || '';
  const nextParam = sp.get('next') || '';
  const nextUrl = beli ? `/tambah-paket?beli=${encodeURIComponent(beli)}` : nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  useEffect(() => {
    if (!nextUrl) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace(nextUrl);
    });
  }, [nextUrl, router]);

  const googleLogin = async () => {
    setGoogleBusy(true);
    setError('');
    try {
      if (nextUrl) sessionStorage.setItem('post_login_next', nextUrl);
      else sessionStorage.removeItem('post_login_next');
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError('Gagal membuka login Google. Coba lagi beberapa saat.');
      setGoogleBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError('Email atau password salah.');
      setLoading(false);
      return;
    }
    try {
      clearMe({ silent: true });
      const me = await loadMe({ force: true });
      router.replace(me.profile.role === 'admin' ? '/admin' : nextUrl || '/dashboard');
    } catch {
      setError('Akun belum diaktifkan admin. Hubungi admin lewat WhatsApp.');
      await supabase.auth.signOut();
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-frame">
        <div className="auth-panel">
          <div className="flex items-center justify-between border-b border-rule pb-4">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cobalt text-xs font-bold text-white">OS</span>
              <span className="font-serif text-xl font-medium tracking-tight text-ink">OneShoot ASN</span>
            </Link>
            <Link href="/" className="text-xs font-medium text-muted hover:text-ink">Beranda</Link>
          </div>

          <div>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-ink">Masuk atau daftar</h1>
            <p className="mt-1 text-sm text-muted">Gunakan akun Google untuk pendaftaran baru, atau email dan password untuk akun lama.</p>
          </div>

          {beli && (
            <p className="rounded-xl border border-amberEdge bg-amberSoft p-3.5 text-sm text-amber">
              Masuk dengan akun Google atau akun yang sudah ada untuk melanjutkan pembelian paket pilihanmu.
            </p>
          )}

          <button
            type="button"
            onClick={googleLogin}
            disabled={googleBusy || loading}
            className="btn-o w-full !min-h-12 !font-semibold"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z" />
              <path fill="#34A853" d="M3.6 7.3l3.2 2.3C7.7 7.4 9.7 6 12 6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 8.3 2.5 5.1 4.6 3.6 7.3z" />
              <path fill="#FBBC05" d="M12 21.5c2.5 0 4.7-.8 6.3-2.3l-2.9-2.4c-.8.5-1.9.9-3.4.9-2.6 0-4.8-1.8-5.6-4.2l-3.2 2.5c1.5 3.2 4.8 5.5 8.8 5.5z" />
              <path fill="#4285F4" d="M21.1 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.2-1 2.2-2.1 2.9l2.9 2.4c1.7-1.6 2.8-4 2.8-7.6z" />
            </svg>
            {googleBusy ? 'Membuka Google…' : 'Lanjutkan dengan Google'}
          </button>

          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-rule" />
            <span>atau masuk dengan email</span>
            <span className="h-px flex-1 bg-rule" />
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label" htmlFor="login-email">Email</label>
              <input id="login-email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="login-password">Password</label>
              <input id="login-password" className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && <p className="rounded-xl border border-crimsonEdge bg-crimsonSoft p-3 text-sm text-crimson">{error}</p>}
            <button className="btn w-full !min-h-11" disabled={loading || googleBusy}>{loading ? 'Memeriksa…' : 'Masuk'}</button>
            <div className="flex items-center justify-between text-sm">
              <Link href="/lupa-password" className="font-medium text-cobalt underline-offset-4 hover:underline">Lupa password?</Link>
              <Link href="/syarat-ketentuan" className="text-xs text-muted hover:text-ink">Syarat &amp; Ketentuan</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense fallback={<div className="auth-wrap"><div className="auth-frame"><div className="auth-panel"><p className="text-sm text-muted">Memuat halaman masuk…</p></div></div></div>}>
      <LoginInner />
    </Suspense>
  );
}
