import { Suspense } from 'react';
import { apiGet } from '../../lib/server-api';
import type { Category, Paginated, Product } from '../../lib/types';
import ProductCard from '../../components/ProductCard';
import CatalogFilters, { CatalogFilters as Filters } from '../../components/CatalogFilters';
import Pagination from '../../components/Pagination';

export const revalidate = 120;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const FILTER_KEYS = ['q', 'category', 'minPrice', 'maxPrice', 'condition', 'listingType', 'currency', 'sort'] as const;

function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;

  const filters: Filters = {
    q: first(sp.q),
    category: first(sp.category),
    minPrice: first(sp.minPrice),
    maxPrice: first(sp.maxPrice),
    condition: first(sp.condition),
    listingType: first(sp.listingType),
    currency: first(sp.currency),
    sort: first(sp.sort) ?? 'newest',
  };
  const page = Math.max(1, Number(first(sp.page)) || 1);

  const qs = new URLSearchParams();
  FILTER_KEYS.forEach((k) => filters[k] && qs.set(k, filters[k]!));
  const queryString = qs.toString();

  const apiQs = new URLSearchParams(queryString);
  apiQs.set('page', String(page));
  apiQs.set('limit', '12');

  const emptyPage: Paginated<Product> = { items: [], total: 0, page, limit: 12, totalPages: 1 };
  const [data, categories] = await Promise.all([
    apiGet<Paginated<Product>>(`/products?${apiQs.toString()}`).catch(() => emptyPage),
    apiGet<Category[]>('/categories').catch(() => [] as Category[]),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold">Catalogo</h1>
      <p className="mt-1 text-sm text-slate-500">
        {data.total} producto{data.total !== 1 ? 's' : ''} encontrado{data.total !== 1 ? 's' : ''}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Suspense>
            <CatalogFilters categories={categories} initial={filters} />
          </Suspense>
        </div>

        <div>
          {data.items.length === 0 ? (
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
              <Pagination page={data.page} totalPages={data.totalPages} query={queryString} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
