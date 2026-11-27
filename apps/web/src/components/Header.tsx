'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '../store/cart';
import { useSiteConfig } from '../lib/use-site-config';
import { waUrl } from '../lib/whatsapp';

export default function Header() {
  const router = useRouter();
  const count = useCart((s) => s.count());
  const [q, setQ] = useState('');
  const { data: config } = useSiteConfig();

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/catalogo?q=${encodeURIComponent(q.trim())}` : '/catalogo');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-brand-700">
          {config?.siteName || 'FORTEZZE'}
        </Link>

        <form onSubmit={onSearch} className="hidden flex-1 md:block">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar productos..."
            className="w-full rounded-full border border-slate-300 bg-slate-50 px-4 py-2 text-sm outline-none focus:border-brand-500 focus:bg-white"
          />
        </form>

        <nav className="ml-auto flex items-center gap-2">
          <a
            href={waUrl('Hola! Vi la web y quiero hacer una consulta.', config)}
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-full bg-whatsapp px-4 py-2 text-sm font-semibold text-white hover:opacity-90 sm:block"
          >
            WhatsApp
          </a>
          <Link
            href="/carrito"
            className="relative rounded-full border border-slate-300 px-4 py-2 text-sm font-medium hover:border-brand-500"
          >
            Carrito
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        </nav>
      </div>
      <form onSubmit={onSearch} className="px-4 pb-3 md:hidden">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar productos..."
          className="w-full rounded-full border border-slate-300 bg-slate-50 px-4 py-2 text-sm outline-none"
        />
      </form>
    </header>
  );
}
