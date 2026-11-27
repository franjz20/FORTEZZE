'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '../../lib/api';
import type { Category, Currency, ListingType, Product, ProductImage } from '../../lib/types';
import AttributeFields from '../../components/AttributeFields';
import ImageUploader from '../../components/ImageUploader';

const inputClass = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm';

export default function AdminProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id && id !== 'nuevo';
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [currency, setCurrency] = useState<Currency>('ARS');
  const [listingType, setListingType] = useState<ListingType>('SALE');
  const [condition, setCondition] = useState<'NEW' | 'USED'>('USED');
  const [stock, setStock] = useState('0');
  const [status, setStatus] = useState<'DRAFT' | 'ACTIVE' | 'INACTIVE'>('DRAFT');
  const [isFeatured, setIsFeatured] = useState(false);
  const [location, setLocation] = useState('');
  const [attributes, setAttributes] = useState<Record<string, unknown>>({});
  const [images, setImages] = useState<ProductImage[]>([]);

  const { data: categories } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => api.get<Category[]>('/admin/categories'),
  });

  const { data: product, isLoading } = useQuery({
    queryKey: ['admin', 'product', id],
    queryFn: () => api.get<Product>(`/admin/products/${id}`),
    enabled: isEdit,
  });

  useEffect(() => {
    if (!product) return;
    setTitle(product.title);
    setSlug(product.slug);
    setCategoryId(product.categoryId);
    setDescription(product.description ?? '');
    setPrice(product.price === null ? '' : String(product.price));
    setCompareAtPrice(product.compareAtPrice ? String(product.compareAtPrice) : '');
    setCurrency(product.currency);
    setListingType(product.listingType);
    setCondition(product.condition);
    setStock(String(product.stock));
    setStatus(product.status);
    setIsFeatured(product.isFeatured);
    setLocation(product.location ?? '');
    setAttributes(product.attributes ?? {});
    setImages(product.images ?? []);
  }, [product]);

  const flatCategories = useMemo(() => {
    const flat = (cats: Category[] | undefined): Category[] =>
      (cats ?? []).flatMap((c) => [c, ...flat(c.children)]);
    return flat(categories);
  }, [categories]);

  const selectedCategory = flatCategories.find((c) => c.id === categoryId);
  const attributeSchema = selectedCategory?.attributes ?? [];
  const isInquiry = selectedCategory?.purchaseMode === 'INQUIRY';

  useEffect(() => {
    if (selectedCategory?.allowsRent !== true && listingType === 'RENT') {
      setListingType('SALE');
    }
  }, [selectedCategory?.allowsRent, listingType]);

  const save = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      isEdit ? api.patch(`/admin/products/${id}`, body) : api.post('/admin/products', body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      router.push('/admin/productos');
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : 'Error al guardar'),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!categoryId) {
      setError('Selecciona una categoria');
      return;
    }
    save.mutate({
      title,
      slug: slug || undefined,
      categoryId,
      description: description || undefined,
      price: price === '' ? null : Number(price),
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
      currency,
      listingType,
      condition,
      stock: isInquiry ? undefined : Number(stock) || 0,
      status,
      isFeatured,
      location: location || undefined,
      attributes,
      images: images.map((img, i) => ({ url: img.url, publicId: img.publicId, sortOrder: i })),
    });
  };

  if (isEdit && isLoading) {
    return <div className="h-96 animate-pulse rounded-xl bg-slate-200" />;
  }

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{isEdit ? 'Editar producto' : 'Nuevo producto'}</h1>
        <Link href="/admin/productos" className="text-sm text-slate-500 hover:text-brand-600">
          ← Volver
        </Link>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium">Titulo *</label>
          <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Slug (URL)</label>
          <input
            className={inputClass}
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="se genera del titulo"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Categoria *</label>
          <select
            className={inputClass}
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setAttributes({});
            }}
            required
          >
            <option value="">Seleccionar...</option>
            {flatCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Precio</label>
          <input
            type="number"
            min={0}
            step="0.01"
            className={inputClass}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Vacio = a consultar"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Moneda</label>
          <select className={inputClass} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
            <option value="ARS">ARS ($)</option>
            <option value="USD">USD</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Tipo de publicacion</label>
          <select
            className={inputClass}
            value={listingType}
            onChange={(e) => setListingType(e.target.value as ListingType)}
            disabled={!selectedCategory?.allowsRent}
          >
            <option value="SALE">Venta</option>
            <option value="RENT" disabled={!selectedCategory?.allowsRent}>
              Alquiler{selectedCategory?.allowsRent ? '' : ' (no permitido en esta categoria)'}
            </option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Precio anterior (opcional)</label>
          <input
            type="number"
            min={0}
            step="0.01"
            className={inputClass}
            value={compareAtPrice}
            onChange={(e) => setCompareAtPrice(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Condicion</label>
          <select className={inputClass} value={condition} onChange={(e) => setCondition(e.target.value as 'NEW' | 'USED')}>
            <option value="USED">Usado</option>
            <option value="NEW">Nuevo</option>
          </select>
        </div>
        {!isInquiry && (
          <div>
            <label className="mb-1 block text-sm font-medium">Stock</label>
            <input
              type="number"
              min={0}
              className={inputClass}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </div>
        )}
        <div>
          <label className="mb-1 block text-sm font-medium">Estado</label>
          <select
            className={inputClass}
            value={status}
            onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'ACTIVE' | 'INACTIVE')}
          >
            <option value="DRAFT">Borrador</option>
            <option value="ACTIVE">Activo (visible)</option>
            <option value="INACTIVE">Inactivo</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Ubicacion</label>
          <input
            className={inputClass}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Ej: Asuncion"
          />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4"
          />
          Destacar en la home
        </label>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium">Descripcion</label>
          <textarea
            rows={4}
            className={inputClass}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>

      {categoryId && attributeSchema.length > 0 && (
        <AttributeFields schema={attributeSchema} values={attributes} onChange={setAttributes} />
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <label className="mb-3 block text-sm font-medium">Imagenes</label>
        <ImageUploader images={images} onChange={setImages} />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded-lg bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {save.isPending ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear producto'}
        </button>
        <Link
          href="/admin/productos"
          className="rounded-lg border border-slate-300 px-6 py-2.5 font-medium hover:bg-slate-50"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
