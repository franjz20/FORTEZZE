import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Category, Product } from '../lib/types';
import { formatPrice } from '../lib/format';
import { useCart } from '../store/cart';
import ConsultDialog from '../components/ConsultDialog';
import ProductCard from '../components/ProductCard';

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [qty, setQty] = useState(1);
  const [consultOpen, setConsultOpen] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const add = useCart((s) => s.add);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api.get<Product>(`/products/${slug}`),
    enabled: !!slug,
  });

  const { data: related } = useQuery({
    queryKey: ['products', 'related', product?.categoryId],
    queryFn: () =>
      api.get<{ items: Product[] } | Product[]>(
        `/products?category=${product!.category.slug}&limit=5`,
      ),
    enabled: !!product,
    select: (d) => ('items' in d ? d.items.filter((p) => p.id !== product?.id).slice(0, 4) : []),
  });

  const { data: category } = useQuery({
    queryKey: ['category', product?.category.slug],
    queryFn: () => api.get<Category>(`/categories/${product!.category.slug}`),
    enabled: !!product,
  });

  if (isLoading) {
    return <div className="mx-auto max-w-7xl px-4 py-8"><div className="h-96 animate-pulse rounded-xl bg-slate-200" /></div>;
  }
  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <p className="text-lg text-slate-500">Producto no encontrado.</p>
        <Link to="/catalogo" className="mt-4 inline-block text-brand-600 hover:underline">Volver al catalogo</Link>
      </div>
    );
  }

  const images = product.images.length ? product.images : [{ url: '', publicId: null, sortOrder: 0 }];
  const isCart = product.category.purchaseMode === 'CART';
  const outOfStock = isCart && product.stock <= 0;
  const isRent = product.listingType === 'RENT';
  const attrs = product.attributes ?? {};
  const attrSchema = category?.attributes ?? [];

  const attributeLabel = (key: string) => attrSchema.find((a) => a.key === key)?.label ?? key;
  const attributeValue = (key: string, value: unknown) => {
    if (typeof value === 'boolean') return value ? 'Si' : 'No';
    const unit = attrSchema.find((a) => a.key === key)?.unit;
    return `${String(value)}${unit ? ` ${unit}` : ''}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-4 text-sm text-slate-500">
        <Link to="/" className="hover:text-brand-600">Inicio</Link>
        {' / '}
        <Link to="/catalogo" className="hover:text-brand-600">Catalogo</Link>
        {' / '}
        <Link to={`/catalogo?category=${product.category.slug}`} className="hover:text-brand-600">
          {product.category.name}
        </Link>
        {' / '}
        <span className="text-slate-800">{product.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Galeria */}
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            {images[imgIdx]?.url ? (
              <img src={images[imgIdx].url} alt={product.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-8xl text-slate-300">📦</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${i === imgIdx ? 'border-brand-600' : 'border-transparent'}`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="text-3xl font-bold">{product.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {product.category.name} · {product.condition === 'NEW' ? 'Nuevo' : 'Usado'}
            {product.location ? ` · ${product.location}` : ''}
          </p>

          {isRent && (
            <span className="mb-1 inline-block rounded-full bg-sky-100 px-3 py-0.5 text-xs font-bold text-sky-700">
              Alquiler
            </span>
          )}
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold">{formatPrice(product.price, product.currency)}</span>
            {isRent && product.price !== null && (
              <span className="text-sm text-slate-400">/mes</span>
            )}
            {product.compareAtPrice &&
              product.price !== null &&
              Number(product.compareAtPrice) > Number(product.price) && (
                <span className="text-lg text-slate-400 line-through">
                  {formatPrice(product.compareAtPrice, product.currency)}
                </span>
              )}
          </div>

          {isCart && (
            <p className="mt-2 text-sm">
              {outOfStock ? (
                <span className="font-semibold text-red-600">Sin stock</span>
              ) : product.stock <= 3 ? (
                <span className="font-semibold text-amber-600">¡Ultimas {product.stock} unidades!</span>
              ) : (
                <span className="text-emerald-600">Disponible</span>
              )}
            </p>
          )}

          {product.description && (
            <p className="mt-4 whitespace-pre-line text-slate-600">{product.description}</p>
          )}

          {/* Atributos dinamicos */}
          {Object.keys(attrs).length > 0 && (
            <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <tbody>
                  {Object.entries(attrs).map(([key, value]) => (
                    <tr key={key} className="border-b border-slate-100 last:border-0">
                      <td className="w-1/3 bg-slate-50 px-4 py-2 font-medium text-slate-600">
                        {attributeLabel(key)}
                      </td>
                      <td className="px-4 py-2">{attributeValue(key, value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Acciones */}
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
        </div>
      </div>

      {/* Relacionados */}
      {related && related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold">Tambien te puede interesar</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <ConsultDialog product={product} open={consultOpen} onClose={() => setConsultOpen(false)} />
    </div>
  );
}
