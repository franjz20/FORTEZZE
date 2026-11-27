import type { MetadataRoute } from 'next';
import { apiGet } from '../lib/server-api';
import type { Category, Paginated, Product } from '../lib/types';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:5173';

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/catalogo`, changeFrequency: 'daily', priority: 0.8 },
  ];

  try {
    const [categories, products] = await Promise.all([
      apiGet<Category[]>('/categories'),
      apiGet<Paginated<Product>>('/products?limit=500'),
    ]);

    const flat = (cats: Category[] | undefined): Category[] =>
      (cats ?? []).flatMap((c) => [c, ...flat(c.children)]);

    const categoryRoutes: MetadataRoute.Sitemap = flat(categories).map((c) => ({
      url: `${base}/catalogo?category=${c.slug}`,
      changeFrequency: 'weekly',
      priority: 0.6,
    }));

    const productRoutes: MetadataRoute.Sitemap = products.items.map((p) => ({
      url: `${base}/producto/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

    return [...staticRoutes, ...categoryRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
