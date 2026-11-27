'use client';

import { useState } from 'react';
import type { Product } from '../lib/types';
import { useCart } from '../store/cart';
import ConsultDialog from './ConsultDialog';

export default function ProductActions({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const [consultOpen, setConsultOpen] = useState(false);
  const add = useCart((s) => s.add);

  const isCart = product.category.purchaseMode === 'CART';
  const outOfStock = isCart && product.stock <= 0;

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {isCart && !outOfStock && (
          <div className="flex items-center rounded-lg border border-slate-300">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2 hover:bg-slate-100">−</button>
            <span className="w-10 text-center font-semibold">{qty}</span>
            <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="px-3 py-2 hover:bg-slate-100">+</button>
          </div>
        )}
        {isCart && (
          <button
            onClick={() => add(product, qty)}
            disabled={outOfStock}
            className="rounded-lg bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Agregar al carrito
          </button>
        )}
        <button
          onClick={() => setConsultOpen(true)}
          className="rounded-lg bg-whatsapp px-6 py-3 font-semibold text-white hover:opacity-90"
        >
          Consultar por WhatsApp
        </button>
      </div>

      <ConsultDialog product={product} open={consultOpen} onClose={() => setConsultOpen(false)} />
    </>
  );
}
