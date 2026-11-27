'use client';

import { FormEvent, useState } from 'react';
import type { Product } from '../lib/types';
import { productConsultUrl } from '../lib/whatsapp';
import { useSiteConfig } from '../lib/use-site-config';
import { api } from '../lib/api';

/**
 * Dialogo "Consultar por WhatsApp": el comprador puede agregar una nota
 * opcional antes de abrir wa.me con el mensaje compuesto.
 */
export default function ConsultDialog({
  product,
  open,
  onClose,
}: {
  product: Product;
  open: boolean;
  onClose: () => void;
}) {
  const [note, setNote] = useState('');
  const { data: config } = useSiteConfig();

  if (!open) return null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Log de consulta (fire-and-forget) para metricas del admin
    api
      .post('/consultations', { productId: product.id, message: note || undefined })
      .catch(() => undefined);
    window.open(productConsultUrl(product, note, config), '_blank', 'noopener,noreferrer');
    setNote('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold">Consultar por WhatsApp</h3>
        <p className="mt-1 line-clamp-1 text-sm text-slate-500">{product.title}</p>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="Escribi tu consulta (opcional)... ej: ¿Hacen envios? ¿Esta disponible?"
            className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-brand-500"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-300 py-2 text-sm font-medium hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-whatsapp py-2 text-sm font-bold text-white hover:opacity-90"
            >
              Enviar consulta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
