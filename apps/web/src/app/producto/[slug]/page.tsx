import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiGet } from '../../../lib/server-api';
import type { Category, Paginated, Product } from '../../../lib/types';
import { formatPrice } from '../../../lib/format';
import ProductCard from '../../../components/ProductCard';
import ProductActions from '../../../components/ProductActions';
import ProductGallery from '../../../components/ProductGallery';

export const revalidate = 120;

type Params = Promise<{ slug: string }>;

async function getProduct(slug: string): Promise<Product | null> {
  try {
    return await apiGet<Product>(`/products/${slug}`, 120);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: 'Producto no encontrado' };

  const title = `${product.title} — ${product.category.name}`;
  const description =
    product.description?.slice(0, 160) ??
    `${product.title} en ${product.category.name}. ${formatPrice(product.price, product.currency)}${
      product.listingType === 'RENT' ? ' por mes' : ''
    }`;
  const image = product.images[0]?.url;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function ProductDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [category, related] = await Promise.all([
    apiGet<Category>(`/categories/${product.category.slug}`).catch(() => null),
    apiGet<Paginated<Product>>(`/products?category=${product.category.slug}&limit=5`).catch(() => null),
  ]);
  const images = product.images.length
    ? product.images
    : [{ url: '', publicId: null, sortOrder: 0 }];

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

  const relatedItems =
    related?.items.filter((p) => p.id !== product.id).slice(0, 4) ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* JSON-LD para SEO/e-commerce */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.title,
            description: product.description ?? undefined,
            image: product.images.map((i) => i.url),
            category: product.category.name,
            offers: {
              '@type': 'Offer',
              priceCurrency: product.currency,
              price: product.price ?? undefined,
              availability:
                product.stock > 0
                  ? 'https://schema.org/InStock'
                  : 'https://schema.org/OutOfStock',
              url: `/producto/${product.slug}`,
            },
          }),
        }}
      />

      <nav className="mb-4 text-sm text-slate-500">
        <Link href="/" className="hover:text-brand-600">Inicio</Link>
        {' / '}
        <Link href="/catalogo" className="hover:text-brand-600">Catalogo</Link>
        {' / '}
        <Link href={`/catalogo?category=${product.category.slug}`} className="hover:text-brand-600">
          {product.category.name}
        </Link>
        {' / '}
        <span className="text-slate-800">{product.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Galeria */}
        <ProductGallery title={product.title} images={images} />

        {/* Info */}
        <div>
          <h1 className="text-3xl font-bold">{product.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {product.category.name} · {product.condition === 'NEW' ? 'Nuevo' : 'Usado'}
            {product.location ? ` · ${product.location}` : ''}
          </p>

          {isRent && (
            <span className="mb-1 mt-2 inline-block rounded-full bg-sky-100 px-3 py-0.5 text-xs font-bold text-sky-700">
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

          <ProductActions product={product} />
        </div>
      </div>

      {/* Relacionados */}
      {relatedItems.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold">Tambien te puede interesar</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {relatedItems.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
