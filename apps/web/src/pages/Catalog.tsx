import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Paginated, Product } from '../lib/types';
import ProductCard from '../components/ProductCard';
import CatalogFilters, { CatalogFilters as Filters } from '../components/CatalogFilters';
import Pagination from '../components/Pagination';

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState<Filters>({
    q: params.get('q') ?? undefined,
    category: params.get('category') ?? undefined,
    sort: params.get('sort') ?? 'newest',
  });
  const [page, setPage] = useState(1);

  const queryString = useMemo(() => {
    const sp = new URLSearchParams();
    if (filters.q) sp.set('q', filters.q);
    if (filters.category) sp.set('category', filters.category);
    if (filters.minPrice) sp.set('minPrice', filters.minPrice);
    if (filters.maxPrice) sp.set('maxPrice', filters.maxPrice);
    if (filters.condition) sp.set('condition', filters.condition);
    if (filters.listingType) sp.set('listingType', filters.listingType);
    if (filters.currency) sp.set('currency', filters.currency);
    if (filters.sort) sp.set('sort', filters.sort);
    sp.set('page', String(page));
    sp.set('limit', '12');
    return sp.toString();
  }, [filters, page]);

  const { data, isLoading } = useQuery({
    queryKey: ['products', 'list', queryString],
    queryFn: () => api.get<Paginated<Product>>(`/products?${queryString}`),
  });

  const onFiltersChange = (f: Filters) => {
    setFilters(f);
    setPage(1);
    const sp = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => v && sp.set(k, v));
    setParams(sp, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold">Catalogo</h1>
      {data && (
        <p className="mt-1 text-sm text-slate-500">
          {data.total} producto{data.total !== 1 ? 's' : ''} encontrado{data.total !== 1 ? 's' : ''}
        </p>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <CatalogFilters filters={filters} onChange={onFiltersChange} />
        </div>

        <div>
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-slate-200" />
              ))}
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-slate-500">
              No se encontraron productos con esos filtros.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {data.items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
