import { rupiah, adaDiskon, hemat } from '@/lib/config';

export default function Price({ price, original, size = 'lg' }) {
  const diskon = adaDiskon(price, original);
  return (
    <div className="tnum flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
      {diskon && (
        <s className="text-sm text-muted decoration-crimson/70 decoration-[1.5px]">
          {rupiah(original)}
        </s>
      )}
      <span className={size === 'lg' ? 'text-2xl font-bold tracking-tight text-ink' : 'text-base font-bold text-ink'}>
        {Number(price) > 0 ? rupiah(price) : 'Gratis'}
      </span>
      {diskon && (
        <span className="rounded-md border border-forestEdge bg-forestSoft px-2 py-0.5 text-xs font-semibold text-forest">
          Hemat {hemat(price, original)}%
        </span>
      )}
    </div>
  );
}
