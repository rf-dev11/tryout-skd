import Link from 'next/link';

export default function BrandMark({ href = '/', dark = false, compact = false, className = '' }) {
  const content = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src="/logo.png"
        alt="Logo OneShoot ASN"
        width={compact ? 32 : 38}
        height={compact ? 32 : 38}
        className={`${compact ? 'h-8 w-8' : 'h-9 w-9'} shrink-0 rounded-full object-contain`}
      />
      <span className={`font-display font-bold tracking-tight ${compact ? 'text-lg' : 'text-xl sm:text-[1.35rem]'} ${dark ? 'text-white' : 'text-ink'}`}>
        OneShoot <span className={dark ? 'text-gold' : 'text-brand'}>ASN</span>
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className={`inline-flex items-center rounded-lg ${dark ? 'focus-visible:!outline-gold' : ''}`}>
      {content}
    </Link>
  );
}
