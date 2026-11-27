import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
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
  filters,
  onChange,
}: {
  filters: CatalogFilters;
  onChange: (f: CatalogFilters) => void;
}) {
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get<Category[]>('/categories'),
    staleTime: 300_000,
  });

  const flat = (cats: Category[] | undefined): Category[] =>
    (cats ?? []).flatMap((c) => [c, ...flat(c.children)]);

  const set = (patch: Partial<CatalogFilters>) => onChange({ ...filters, ...patch });

  return (
    <aside className="space-y-5">
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Buscar</label>
        <input
          value={filters.q ?? ''}
          onChange={(e) => set({ q: e.target.value })}
          placeholder="Texto..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Categoria</label>
        <select
          value={filters.category ?? ''}
          onChange={(e) => set({ category: e.target.value || undefined })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
            value={filters.minPrice ?? ''}
            onChange={(e) => set({ minPrice: e.target.value })}
            placeholder="Min"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            value={filters.maxPrice ?? ''}
            onChange={(e) => set({ maxPrice: e.target.value })}
            placeholder="Max"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Condicion</label>
        <select
          value={filters.condition ?? ''}
          onChange={(e) => set({ condition: e.target.value || undefined })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">Todas</option>
          <option value="NEW">Nuevo</option>
          <option value="USED">Usado</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Tipo</label>
        <select
          value={filters.listingType ?? ''}
          onChange={(e) => set({ listingType: e.target.value || undefined })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">Todos</option>
          <option value="SALE">Venta</option>
          <option value="RENT">Alquiler</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Moneda</label>
        <select
          value={filters.currency ?? ''}
          onChange={(e) => set({ currency: e.target.value || undefined })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">Todas</option>
          <option value="ARS">ARS ($)</option>
          <option value="USD">USD</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Ordenar por</label>
        <select
          value={filters.sort ?? 'newest'}
          onChange={(e) => set({ sort: e.target.value })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="newest">Mas nuevos</option>
          <option value="relevant">Relevancia</option>
          <option value="price_asc">Precio: menor a mayor</option>
          <option value="price_desc">Precio: mayor a menor</option>
        </select>
      </div>

      <button
        onClick={() => onChange({})}
        className="w-full rounded-lg border border-slate-300 py-2 text-sm text-slate-600 hover:bg-slate-100"
      >
        Limpiar filtros
      </button>
    </aside>
  );
}
