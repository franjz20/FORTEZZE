'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Category } from '../lib/types';

export interface CatalogFilters {
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  condition?: string;
  listingType?: string;
  currency?: string;
  sort?: string;
}

export default function CatalogFilters({
  categories,
  initial,
}: {
  categories: Category[];
  initial: CatalogFilters;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q ?? '');

  const flat = (cats: Category[] | undefined): Category[] =>
    (cats ?? []).flatMap((c) => [c, ...flat(c.children)]);

  const apply = (patch: Partial<CatalogFilters>) => {
    const merged: CatalogFilters = { ...initial, ...patch };
    const sp = new URLSearchParams();
    Object.entries(merged).forEach(([k, v]) => {
      if (v) sp.set(k, v);
    });
    router.push(`/catalogo?${sp.toString()}`);
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    apply({ q: q.trim() || undefined });
  };

  const selectClass = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm';

  return (
    <aside className="space-y-5">
      <form onSubmit={submitSearch}>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Buscar</label>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Texto..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </form>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Categoria</label>
        <select
          value={initial.category ?? ''}
          onChange={(e) => apply({ category: e.target.value || undefined })}
          className={selectClass}
        >
          <option value="">Todas</option>
          {flat(categories).map((c) => (
            <option key={c.id} value={c.slug}>
              {c.parentId ? '— ' : ''}
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Precio</label>
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            defaultValue={initial.minPrice ?? ''}
            onBlur={(e) => apply({ minPrice: e.target.value || undefined })}
            placeholder="Min"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            defaultValue={initial.maxPrice ?? ''}
            onBlur={(e) => apply({ maxPrice: e.target.value || undefined })}
            placeholder="Max"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Condicion</label>
        <select
          value={initial.condition ?? ''}
          onChange={(e) => apply({ condition: e.target.value || undefined })}
          className={selectClass}
        >
          <option value="">Todas</option>
          <option value="NEW">Nuevo</option>
          <option value="USED">Usado</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Tipo</label>
        <select
          value={initial.listingType ?? ''}
          onChange={(e) => apply({ listingType: e.target.value || undefined })}
          className={selectClass}
        >
          <option value="">Todos</option>
          <option value="SALE">Venta</option>
          <option value="RENT">Alquiler</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Moneda</label>
        <select
          value={initial.currency ?? ''}
          onChange={(e) => apply({ currency: e.target.value || undefined })}
          className={selectClass}
        >
          <option value="">Todas</option>
          <option value="ARS">ARS ($)</option>
          <option value="USD">USD</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Ordenar por</label>
        <select
          value={initial.sort ?? 'newest'}
          onChange={(e) => apply({ sort: e.target.value })}
          className={selectClass}
        >
          <option value="newest">Mas nuevos</option>
          <option value="relevant">Relevancia</option>
          <option value="price_asc">Precio: menor a mayor</option>
          <option value="price_desc">Precio: mayor a menor</option>
        </select>
      </div>

      <button
        onClick={() => router.push('/catalogo')}
        className="w-full rounded-lg border border-slate-300 py-2 text-sm text-slate-600 hover:bg-slate-100"
      >
        Limpiar filtros
      </button>
    </aside>
  );
}
