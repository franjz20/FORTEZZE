'use client';

import { FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '../../store/cart';
import { cartConsultUrl } from '../../lib/whatsapp';
import { useSiteConfig } from '../../lib/use-site-config';
import { api } from '../../lib/api';
import { formatPrice } from '../../lib/format';
import type { Currency } from '../../lib/types';

export default function Cart() {
  const { items, setQty, remove, clear } = useCart();
  const { data: config } = useSiteConfig();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const totals = useMemo(() => {
    const map = new Map<Currency, number>();
    for (const i of items) {
      if (i.price === null) continue;
      map.set(i.currency, (map.get(i.currency) ?? 0) + i.price * i.qty);
    }
    return map;
  }, [items]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!items.length) return;
    api
      .post('/consultations', {
        items: items.map((i) => ({ productId: i.productId, title: i.title, qty: i.qty, price: i.price })),
        message: `Pedido desde carrito. Nombre: ${name || '-'} Tel: ${phone || '-'}`,
      })
      .catch(() => undefined);
    const url = cartConsultUrl(
      items.map((i) => ({ title: i.title, qty: i.qty, price: i.price, currency: i.currency })),
      { name, phone },
      config,
    );
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (!items.length) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-xl font-semibold">Tu carrito esta vacio</p>
        <Link href="/catalogo" className="mt-4 inline-block rounded-lg bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700">
          Explorar catalogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">Tu carrito</h1>

      <div className="mt-6 space-y-4">
        {items.map((item) => (
          <div key={item.productId} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
              {item.image ? (
                <Image src={item.image} alt={item.title} fill sizes="80px" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-2xl text-slate-300">📦</div>
              )}
            </div>
            <div className="flex-1">
              <Link href={`/producto/${item.slug}`} className="font-medium hover:text-brand-600">
                {item.title}
              </Link>
              <p className="text-sm text-slate-500">
                {formatPrice(item.price, item.currency)} c/u
                {item.listingType === 'RENT' && <span className="ml-1 text-xs text-sky-600">(alquiler/mes)</span>}
              </p>
            </div>
            <div className="flex items-center rounded-lg border border-slate-300">
              <button onClick={() => setQty(item.productId, item.qty - 1)} className="px-3 py-1.5 hover:bg-slate-100">−</button>
              <span className="w-8 text-center text-sm font-semibold">{item.qty}</span>
              <button onClick={() => setQty(item.productId, item.qty + 1)} className="px-3 py-1.5 hover:bg-slate-100">+</button>
            </div>
            <div className="w-28 text-right font-bold">
              {item.price === null ? 'A consultar' : formatPrice(item.price * item.qty, item.currency)}
            </div>
            <button onClick={() => remove(item.productId)} className="text-slate-400 hover:text-red-500" title="Eliminar">
              ✕
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={submit} className="mt-8 grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-2">
        <div>
          <h2 className="font-bold">Tus datos (opcional)</h2>
          <p className="mt-1 text-sm text-slate-500">Se incluyen en el mensaje de WhatsApp.</p>
          <div className="mt-4 space-y-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Tu telefono"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div className="flex flex-col justify-between">
          <div className="text-right">
            <p className="text-sm text-slate-500">Total estimado</p>
            {[...totals.entries()].map(([currency, total]) => (
              <p key={currency} className="text-3xl font-extrabold">{formatPrice(total, currency)}</p>
            ))}
            {totals.size === 0 && <p className="text-3xl font-extrabold">A consultar</p>}
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={clear}
              className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-medium hover:bg-slate-50"
            >
              Vaciar
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-whatsapp px-4 py-3 font-bold text-white hover:opacity-90"
            >
              Enviar pedido por WhatsApp
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
