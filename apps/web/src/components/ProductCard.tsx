'use client';

import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '../lib/types';
import { formatPrice } from '../lib/format';
import { useCart } from '../store/cart';

export default function ProductCard({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const image = product.images[0]?.url;
  const isCart = product.category.purchaseMode === 'CART';
  const outOfStock = isCart && product.stock <= 0;
  const isRent = product.listingType === 'RENT';

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link href={`/producto/${product.slug}`} className="relative block aspect-square bg-slate-100">
        {image ? (
          <Image
            src={image}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl text-slate-300">📦</div>
        )}
        {isRent && (
          <span className="absolute left-2 top-2 rounded-full bg-sky-500 px-2 py-0.5 text-[11px] font-bold text-white">
            Alquiler
          </span>
        )}
        {!isRent && product.isFeatured && (
          <span className="absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-amber-900">
            Destacado
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-bold text-slate-600">
            Sin stock
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <Link href={`/producto/${product.slug}`} className="line-clamp-2 text-sm font-medium text-slate-800 hover:text-brand-700">
          {product.title}
        </Link>
        <p className="text-xs text-slate-400">{product.category.name}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <p className="text-lg font-bold text-slate-900">
              {formatPrice(product.price, product.currency)}
              {isRent && product.price !== null && (
                <span className="text-xs font-normal text-slate-400">/mes</span>
              )}
            </p>
            {product.compareAtPrice &&
              product.price !== null &&
              Number(product.compareAtPrice) > Number(product.price) && (
                <p className="text-xs text-slate-400 line-through">
                  {formatPrice(product.compareAtPrice, product.currency)}
                </p>
              )}
          </div>
          {isCart ? (
            <button
              onClick={() => add(product)}
              disabled={outOfStock}
              className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {outOfStock ? 'Sin stock' : 'Agregar'}
            </button>
          ) : (
            <Link
              href={`/producto/${product.slug}`}
              className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
            >
              Consultar
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
