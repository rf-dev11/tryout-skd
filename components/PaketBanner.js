import { paketLabel } from '@/lib/config';

// Banner paket 16:9. Tanpa gambar, tampilkan blok kertas bertekstur halus dengan judul jenis paket.
export default function PaketBanner({ p }) {
  if (p.banner_url) {
    return (
      <img
        src={p.banner_url}
        alt={`Banner ${p.title}`}
        width={640}
        height={360}
        loading="lazy"
        className="aspect-[16/9] w-full border-b border-rule object-cover"
      />
    );
  }
  return (
    <div className="flex aspect-[16/9] w-full flex-col justify-between border-b border-rule bg-subtle bg-[repeating-linear-gradient(135deg,rgba(23,25,28,0.035)_0_1px,transparent_1px_14px)] p-5">
      <span className="self-start rounded-md border border-rule bg-white px-2.5 py-0.5 text-xs font-medium text-muted">
        OneShoot ASN
      </span>
      <span className="font-serif text-2xl font-medium leading-tight tracking-tight text-ink">
        {paketLabel(p)}
      </span>
    </div>
  );
}
