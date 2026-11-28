'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { clearMe, loadMe } from '@/lib/useMe';

function readNext() {
  try {
    const v = sessionStorage.getItem('post_login_next') || '';
    sessionStorage.removeItem('post_login_next');
    return v.startsWith('/') && !v.startsWith('//') ? v : '';
  } catch {
    return '';
  }
}

export default function AuthCallback() {
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let timer = null;

    const finish = async () => {
      try {
        clearMe({ silent: true });
        const me = await loadMe({ force: true });
        if (!active) return;
        const next = readNext();
        router.replace(me.profile.role === 'admin' ? '/admin' : next || '/dashboard');
      } catch (e) {
        if (!active) return;
        await supabase.auth.signOut().catch(() => {});
        setError(e?.message || 'Gagal menyelesaikan login Google. Silakan coba lagi.');
      }
    };

    const sp = new URLSearchParams(window.location.search);
    const hp = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const authErr = sp.get('error_description') || sp.get('error') || hp.get('error_description') || hp.get('error');
    if (authErr) {
      setError('Login Google dibatalkan atau gagal. Silakan coba lagi.');
      return undefined;
    }

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        sub.subscription.unsubscribe();
        window.clearTimeout(timer);
        finish();
      }
    });

    supabase.auth.getSession().then(({ data, error: sessionErr }) => {
      if (!active) return;
      if (sessionErr) {
        setError('Sesi Google tidak valid. Silakan coba masuk lagi.');
        return;
      }
      if (data.session) {
        sub.subscription.unsubscribe();
        window.clearTimeout(timer);
        finish();
      }
    });

    timer = window.setTimeout(() => {
      if (active) setError('Waktu tunggu login habis. Silakan coba masuk lagi.');
    }, 10000);

    return () => {
      active = false;
      window.clearTimeout(timer);
      sub.subscription.unsubscribe();
    };
  }, [router]);

  return (
    <div className="auth-wrap">
      <div className="auth-frame">
        <div className="auth-panel">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cobalt text-xs font-bold text-white">OS</span>
            <span className="font-serif text-xl font-medium tracking-tight text-ink">OneShoot ASN</span>
          </Link>
          <h1 className="font-serif text-2xl font-medium tracking-tight text-ink">
            {error ? 'Login belum berhasil' : 'Menyiapkan akunmu…'}
          </h1>
          {error ? (
            <>
              <p className="rounded-xl border border-crimsonEdge bg-crimsonSoft p-3.5 text-sm text-crimson">{error}</p>
              <Link href="/login" className="btn w-full">Kembali ke halaman masuk</Link>
            </>
          ) : (
            <p className="text-sm text-muted">Mohon tunggu sebentar, kamu akan segera diarahkan ke aplikasi.</p>
          )}
        </div>
      </div>
    </div>
  );
}
