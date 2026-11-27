import Link from 'next/link';

interface Props {
  page: number;
  totalPages: number;
  /** Querystring base (sin page) para construir los links, ej: "q=auto&sort=newest" */
  query: string;
}

export default function Pagination({ page, totalPages, query }: Props) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
    if (totalPages <= 7) return i + 1;
    if (page <= 4) return i + 1;
    if (page >= totalPages - 3) return totalPages - 6 + i;
    return page - 3 + i;
  });
  const href = (p: number) => `/catalogo?${query ? `${query}&` : ''}page=${p}`;

  const btn =
    'rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:border-brand-500';
  const disabled = 'pointer-events-none opacity-40';

  return (
    <nav className="mt-8 flex items-center justify-center gap-1">
      <Link href={href(page - 1)} aria-disabled={page <= 1} className={`${btn} ${page <= 1 ? disabled : ''}`}>
        ←
      </Link>
      {pages.map((p) => (
        <Link
          key={p}
          href={href(p)}
          className={`rounded-lg px-3 py-1.5 text-sm ${
            p === page ? 'bg-brand-600 font-bold text-white' : btn
          }`}
        >
          {p}
        </Link>
      ))}
      <Link href={href(page + 1)} aria-disabled={page >= totalPages} className={`${btn} ${page >= totalPages ? disabled : ''}`}>
        →
      </Link>
    </nav>
  );
}
