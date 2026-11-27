import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import type { Consultation, Paginated } from '../../lib/types';
import { formatDate } from '../../lib/format';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

function consultationSummary(c: Consultation): string {
  if (c.product?.title) return c.product.title;
  if (Array.isArray(c.items) && c.items.length) {
    return c.items.map((i) => `${i.title ?? i.productId} x${i.qty}`).join(', ');
  }
  return 'Consulta general';
}

export default function AdminConsultations() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'consultations', page],
    queryFn: () => api.get<Paginated<Consultation>>(`/admin/consultations?page=${page}&limit=20`),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Consultas por WhatsApp</h1>
        <a
          href={`${API_BASE}/admin/export/consultations.csv`}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
          onClick={(e) => {
            // fetch con token para la descarga
            e.preventDefault();
            const token = localStorage.getItem('fortezze_token');
            fetch(`${API_BASE}/admin/export/consultations.csv`, {
              headers: { Authorization: `Bearer ${token}` },
            })
              .then((r) => r.blob())
              .then((blob) => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'consultas.csv';
                a.click();
                URL.revokeObjectURL(url);
              });
          }}
        >
          Exportar CSV
        </a>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-500">
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Consulta</th>
              <th className="px-4 py-3">Mensaje</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-400">Cargando...</td></tr>
            )}
            {data?.items.length === 0 && (
              <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-400">Sin consultas todavia.</td></tr>
            )}
            {data?.items.map((c) => (
              <tr key={c.id} className="border-b border-slate-100">
                <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(c.createdAt)}</td>
                <td className="max-w-[280px] px-4 py-3">
                  <p className="truncate font-medium">{consultationSummary(c)}</p>
                </td>
                <td className="max-w-[320px] px-4 py-3 text-slate-500">{c.message ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">Pagina {data.page} de {data.totalPages} ({data.total} total)</span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40"
            >
              ←
            </button>
            <button
              disabled={page >= data.totalPages}
              onClick={() => setPage(page + 1)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40"
            >
              →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
