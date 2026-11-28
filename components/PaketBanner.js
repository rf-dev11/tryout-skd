import { paketLabel } from '@/lib/config';

export default function PaketBanner({ p }) {
  if (p.banner_url) {
    return (
      <img
        src={p.banner_url}
        alt={`Banner ${p.title}`}
        width={640}
        height={360}
        loading="lazy"
        className="aspect-[16/9] w-full border-b-2 border-frame object-cover"
      />
    );
  }
  return (
    <div className="flex aspect-[16/9] w-full flex-col justify-between border-b-2 border-frame bg-frame p-5 text-white">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-md bg-gold px-2.5 py-0.5 text-xs font-bold text-frame">
          {paketLabel(p)}
        </span>
        <img src="/logo.png" alt="" width={28} height={28} className="h-7 w-7 rounded-full object-contain" />
      </div>
      <span className="font-display text-2xl font-bold leading-tight tracking-tight text-white">
        {p.title}
      </span>
    </div>
  );
}
