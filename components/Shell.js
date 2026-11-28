'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLogout } from '@/lib/useMe';
import { Sk } from './Skeleton';

const STUDENT = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/riwayat', label: 'Riwayat' },
  { href: '/ranking', label: 'Ranking' },
  { href: '/profil', label: 'Profil' },
];

const ICONS = {
  '/dashboard': <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  '/riwayat': <><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4.5v4h4" /><path d="M12 7.5V12l3 2" /></>,
  '/ranking': <><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" /></>,
  '/profil': <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
  '/admin': <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />,
  '/admin/pesanan': <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" /><path d="M9 8h6M9 12h6M9 16h4" /></>,
  '/admin/siswa': <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5" /><circle cx="17" cy="9" r="2.5" /><path d="M17 14.5c2.5 0 4.5 1.5 4.5 4" /></>,
  '/admin/instansi': <path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 9h5a1 1 0 0 1 1 1v11M3 21h18M8 8h2M8 12h2M8 16h2" />,
  '/admin/pengumuman': <path d="M3 11v3a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />,
  logout: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
};

function Icon({ name, className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {ICONS[name] || ICONS['/dashboard']}
    </svg>
  );
}

// Shell dipasang sekali di layout: tablet memakai rail ikon, desktop menampilkan sidebar berlabel, mobile memakai bottom nav.
export default function Shell({ me, links = [], admin = false, children }) {
  const path = usePathname() || '';
  const logout = useLogout();
  const student = !admin;
  const nav = [...(student ? STUDENT : []), ...links];
  const on = (h) => (h === '/admin' ? path === h : path === h || path.startsWith(h + '/'));

  return (
    <div className="app-bg">
      <div className="app-frame">
        {/* Tablet (rail ikon) & Desktop (sidebar berlabel) */}
        <aside className="sticky top-0 hidden h-screen w-[76px] shrink-0 flex-col justify-between self-start border-r border-white/10 bg-frame px-3 py-5 text-white md:flex lg:w-[236px] lg:px-4">
          <div className="space-y-6">
            <Link
              href="/"
              aria-label="Beranda OneShoot ASN"
              className="flex items-center gap-3 rounded-xl px-1.5 py-1 focus-visible:!outline-amberSoft lg:px-2"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cobalt text-sm font-bold tracking-wide text-white">
                OS
              </span>
              <span className="hidden font-serif text-lg font-medium tracking-tight text-white lg:block">OneShoot ASN</span>
            </Link>

            <div>
              <p className="mb-2 hidden px-2.5 text-xs font-medium text-slate-300 lg:block">
                {admin ? 'Panel admin' : 'Menu belajar'}
              </p>
              <nav aria-label="Navigasi utama" className="space-y-1">
                {nav.map((l) => {
                  const active = on(l.href);
                  return (
                    <Link
                      key={l.href}
                      href={l.href}
                      aria-label={l.label}
                      aria-current={active ? 'page' : undefined}
                      title={l.label}
                      className={`group relative flex min-h-11 items-center justify-center gap-3 rounded-xl px-2.5 py-2 text-sm transition focus-visible:!outline-amberSoft lg:justify-start ${
                        active ? 'bg-white font-semibold text-ink' : 'text-slate-200 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon name={l.href} className="h-5 w-5 shrink-0" />
                      <span className="hidden truncate lg:block">{l.label}</span>
                      <span className="pointer-events-none absolute left-full z-30 ml-3 hidden whitespace-nowrap rounded-lg border border-white/15 bg-frame px-2.5 py-1 text-xs text-white shadow-md group-hover:block group-focus-visible:block lg:group-hover:hidden lg:group-focus-visible:hidden">
                        {l.label}
                      </span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>

          <button
            type="button"
            aria-label="Keluar dari akun"
            onClick={logout}
            className="flex min-h-11 items-center justify-center gap-3 rounded-xl px-2.5 py-2 text-sm text-slate-200 transition hover:bg-white/10 hover:text-white focus-visible:!outline-amberSoft lg:justify-start"
          >
            <Icon name="logout" className="h-5 w-5 shrink-0" />
            <span className="hidden lg:block">Keluar</span>
          </button>
        </aside>

        <div className="app-panel">
          <header className="sticky top-0 z-10 border-b border-rule bg-paper/95 backdrop-blur-sm">
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
              <Link href="/" className="flex items-center gap-2.5 md:hidden">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cobalt text-xs font-bold text-white">OS</span>
                <span className="font-serif text-xl font-medium tracking-tight text-ink">OneShoot ASN</span>
              </Link>
              <div className="hidden text-sm text-muted md:block">
                {admin ? 'Pengelolaan paket, pesanan, dan soal SKD' : 'Ruang belajar & simulasi SKD CPNS'}
              </div>

              {!me && <Sk className="h-10 w-10 !rounded-full sm:w-44" />}
              {me && (
                <div className="flex items-center gap-2.5">
                  <Link
                    href={student ? '/profil' : '/admin'}
                    aria-label="Buka profil"
                    className="flex min-h-11 items-center gap-2.5 rounded-full border border-rule bg-white py-1 pl-1.5 pr-3.5 transition hover:border-edge sm:min-h-10"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-subtle text-sm font-semibold text-cobalt">
                      {(me.profile.full_name || '?').trim().charAt(0).toUpperCase()}
                    </span>
                    <span className="hidden min-w-0 leading-tight sm:block">
                      <span className="block max-w-[11rem] truncate text-sm font-medium text-ink">{me.profile.full_name}</span>
                      <span className="block max-w-[11rem] truncate text-xs text-muted">
                        {me.profile.role === 'admin' ? 'Admin' : me.profile.instansi_name ? me.profile.instansi_name : 'Peserta'}
                      </span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    aria-label="Keluar dari akun"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-rule bg-white text-ink transition hover:border-edge md:hidden"
                  >
                    <Icon name="logout" className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>

            {/* Admin di ponsel: menu navigasi horizontal */}
            {!student && nav.length > 0 && (
              <div className="flex gap-2 overflow-x-auto border-t border-rule px-4 py-2.5 md:hidden">
                {nav.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    aria-current={on(l.href) ? 'page' : undefined}
                    className={`shrink-0 rounded-lg border px-3.5 py-1.5 text-sm font-medium ${
                      on(l.href) ? 'border-frame bg-frame text-white' : 'border-edge bg-white text-ink'
                    }`}
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            )}
          </header>

          <main className={`mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8 ${student ? 'pb-28 md:pb-12' : 'pb-12'}`}>
            {children}
          </main>
        </div>
      </div>

      {/* Peserta di ponsel: bottom tab bar */}
      {student && (
        <nav aria-label="Menu utama ponsel" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 gap-1 border-t border-white/15 bg-frame px-2 py-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] md:hidden">
          {STUDENT.map((l) => {
            const active = on(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-xs font-medium ${
                  active ? 'bg-white font-semibold text-ink' : 'text-slate-200'
                }`}
              >
                <Icon name={l.href} className="h-5 w-5" />
                {l.label}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
