import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Category, Paginated, Product } from '../lib/types';
import ProductCard from '../components/ProductCard';
import { useSiteConfig, waUrl } from '../lib/whatsapp';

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

export default function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const { data: config } = useSiteConfig();

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get<Category[]>('/categories'),
    staleTime: 300_000,
  });
  const { data: featured } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => api.get<Product[]>('/products/featured?limit=8'),
  });
  const { data: newest } = useQuery({
    queryKey: ['products', 'newest'],
    queryFn: () => api.get<Product[]>('/products/newest?limit=8'),
  });
  const { data: all } = useQuery({
    queryKey: ['products', 'home-count'],
    queryFn: () => api.get<Paginated<Product>>('/products?limit=1'),
  });

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/catalogo?q=${encodeURIComponent(q.trim())}` : '/catalogo');
  };

  const flatCategories = (cats: Category[] | undefined): Category[] =>
    (cats ?? []).flatMap((c) => [c, ...flatCategories(c.children)]);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-sky-400 px-4 py-16 text-white">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
            {config?.siteName || 'Fortezze'}
          </h1>
          <p className="mt-3 text-lg text-brand-100">
            Automotores, inmuebles, antigüedades, joyas, herramientas, hobbies,
            celulares, muebles, deportes e instrumentos musicales.
            {all ? ` Mas de ${all.total} productos disponibles.` : ''}
          </p>
          <form onSubmit={onSearch} className="mx-auto mt-8 flex max-w-xl gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="¿Que estas buscando?"
              className="flex-1 rounded-full px-5 py-3 text-slate-900 outline-none"
            />
            <button className="rounded-full bg-slate-900 px-6 py-3 font-semibold hover:bg-slate-800">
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
              to={`/catalogo?category=${c.slug}`}
              className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm transition hover:border-brand-500 hover:shadow"
            >
              <span className="text-3xl">{categoryIcon(c.slug)}</span>
              <span className="text-sm font-medium">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Destacados */}
      {featured && featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Productos destacados</h2>
            <Link to="/catalogo?sort=relevant" className="text-sm font-medium text-brand-600 hover:underline">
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
      {newest && newest.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Recién llegados</h2>
            <Link to="/catalogo" className="text-sm font-medium text-brand-600 hover:underline">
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
