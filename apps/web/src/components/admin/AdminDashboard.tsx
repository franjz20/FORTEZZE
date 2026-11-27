'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import type { AdminStats } from '../../lib/types';
import { formatDate, formatPrice } from '../../lib/format';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => api.get<AdminStats>('/admin/stats'),
  });

  if (isLoading || !stats) {
    return <div className="h-64 animate-pulse rounded-xl bg-slate-200" />;
  }

  const cards = [
    { label: 'Productos', value: stats.totals.products, to: '/admin/productos' },
    { label: 'Activos', value: stats.totals.activeProducts, to: '/admin/productos?status=ACTIVE' },
    { label: 'Borradores', value: stats.totals.draftProducts, to: '/admin/productos?status=DRAFT' },
    { label: 'Sin stock', value: stats.totals.outOfStock, to: '/admin/productos?stock=0' },
    { label: 'Categorias', value: stats.totals.categories, to: '/admin/categorias' },
    { label: 'Consultas (30d)', value: stats.totals.consultationsLast30d, to: '/admin/consultas' },
  ];

  const maxCount = Math.max(1, ...stats.productsByCategory.map((c) => c.count));

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.to}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow"
          >
            <p className="text-3xl font-extrabold">{c.value}</p>
            <p className="text-sm text-slate-500">{c.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold">Productos por categoria</h2>
          <div className="mt-4 space-y-3">
            {stats.productsByCategory.length === 0 && (
              <p className="text-sm text-slate-400">Sin datos todavia.</p>
            )}
            {stats.productsByCategory.map((c) => (
              <div key={c.categoryId}>
                <div className="flex justify-between text-sm">
                  <span>{c.category}</span>
                  <span className="font-semibold">{c.count}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-brand-600"
                    style={{ width: `${(c.count / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold">Top productos por vistas</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {stats.topProducts.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2 text-sm">
                <Link href={`/producto/${p.slug}`} className="truncate hover:text-brand-600" target="_blank">
                  {p.title}
                </Link>
                <span className="ml-3 shrink-0 text-slate-500">
                  {formatPrice(p.price, p.currency)} · {p.viewCount} vistas
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Consultas recientes</h2>
          <Link href="/admin/consultas" className="text-sm text-brand-600 hover:underline">
            Ver todas →
          </Link>
        </div>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="py-2">Fecha</th>
              <th className="py-2">Producto / Items</th>
              <th className="py-2">Mensaje</th>
            </tr>
          </thead>
          <tbody>
            {stats.recentConsultations.map((c) => (
              <tr key={c.id} className="border-b border-slate-100">
                <td className="whitespace-nowrap py-2 text-slate-500">{formatDate(c.createdAt)}</td>
                <td className="max-w-[240px] truncate py-2">
                  {c.product?.title ??
                    (Array.isArray(c.items) ? `${c.items.length} item(s)` : 'General')}
                </td>
                <td className="max-w-[240px] truncate py-2 text-slate-500">{c.message ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
