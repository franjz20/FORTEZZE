import Link from 'next/link';
import { apiGet } from '../lib/server-api';
import type { Category, Paginated, Product, SiteConfig } from '../lib/types';
import ProductCard from '../components/ProductCard';
import { waUrl } from '../lib/whatsapp';

export const revalidate = 300;

const CATEGORY_ICONS: [RegExp, string][] = [
  [/automotor|autos|motos|camionetas/, '🚗'],
  [/inmueble|casa/, '🏠'],
  [/antig/, '🏺'],
  [/joya/, '💍'],
  [/herramienta/, '🔧'],
  [/pasatiempo|hobb/, '🎮'],
  [/celular/, '📱'],
  [/mueble/, '🛋️'],
  [/deporte/, '⚽'],
  [/instrumento/, '🎸'],
  [/servicio/, '🧰'],
];

function categoryIcon(slug: string): string {
  return CATEGORY_ICONS.find(([re]) => re.test(slug))?.[1] ?? '📦';
}

function flatCategories(cats: Category[] | undefined): Category[] {
  return (cats ?? []).flatMap((c) => [c, ...flatCategories(c.children)]);
}

export default async function Home() {
  const [categories, featured, newest, all, config] = await Promise.all([
    apiGet<Category[]>('/categories').catch(() => [] as Category[]),
    apiGet<Product[]>('/products/featured?limit=8').catch(() => [] as Product[]),
    apiGet<Product[]>('/products/newest?limit=8').catch(() => [] as Product[]),
    apiGet<Paginated<Product>>('/products?limit=1').catch(() => null),
    apiGet<SiteConfig>('/config').catch(() => undefined),
  ]);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-700 to-brand-600 px-4 py-16 text-white">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
            {config?.siteName || 'FORTEZZE'}
          </h1>
          <p className="mt-3 text-lg text-brand-100">
            Automotores, inmuebles, antigüedades, joyas, herramientas, hobbies,
            celulares, muebles, deportes e instrumentos musicales.
            {all ? ` Mas de ${all.total} productos disponibles.` : ''}
          </p>
          <form action="/catalogo" method="get" className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl bg-white p-2 shadow-xl">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ml-3 h-5 w-5 shrink-0 text-slate-400"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              name="q"
              placeholder="¿Que estas buscando?"
              aria-label="Buscar productos"
              className="flex-1 bg-transparent px-2 py-2.5 text-slate-900 outline-none placeholder:text-slate-400"
            />
            <button className="rounded-xl bg-brand-600 px-6 py-2.5 font-semibold text-white transition hover:bg-brand-700">
              Buscar
            </button>
          </form>
        </div>
      </section>

      {/* Categorias */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-2xl font-bold">Categorias</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {flatCategories(categories).map((c) => (
            <Link
              key={c.id}
              href={`/catalogo?category=${c.slug}`}
              className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm transition hover:border-brand-500 hover:shadow"
            >
              <span className="text-3xl">{categoryIcon(c.slug)}</span>
              <span className="text-sm font-medium">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Destacados */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Productos destacados</h2>
            <Link href="/catalogo?sort=relevant" className="text-sm font-medium text-brand-600 hover:underline">
              Ver todos →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recién llegados */}
      {newest.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Recién llegados</h2>
            <Link href="/catalogo" className="text-sm font-medium text-brand-600 hover:underline">
              Ver todos →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {newest.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* CTA WhatsApp */}
      <section className="mx-auto max-w-7xl px-4 pb-12">
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-whatsapp/10 p-8 text-center">
          <h2 className="text-2xl font-bold">¿No encontras lo que buscás?</h2>
          <p className="text-slate-600">Escribinos por WhatsApp y te ayudamos a encontrarlo.</p>
          <a
            href={waUrl('Hola! Busco un producto que no encuentro en la web.', config)}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-whatsapp px-6 py-3 font-bold text-white hover:opacity-90"
          >
            Consultar por WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
