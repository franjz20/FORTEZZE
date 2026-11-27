'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '../../lib/api';
import type { Category, CategoryAttribute, PurchaseMode } from '../../lib/types';
import CategoryAttributeEditor from '../../components/CategoryAttributeEditor';

const inputClass = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm';

export default function AdminCategoryForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id && id !== 'nueva';
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [parentId, setParentId] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [purchaseMode, setPurchaseMode] = useState<PurchaseMode>('CART');
  const [allowsRent, setAllowsRent] = useState(false);
  const [attributes, setAttributes] = useState<CategoryAttribute[]>([]);

  const { data: categories } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => api.get<Category[]>('/admin/categories'),
  });

  const { data: category, isLoading } = useQuery({
    queryKey: ['admin', 'category', id],
    queryFn: () => api.get<Category>(`/admin/categories/${id}`),
    enabled: isEdit,
  });

  useEffect(() => {
    if (!category) return;
    setName(category.name);
    setSlug(category.slug);
    setDescription(category.description ?? '');
    setImageUrl(category.imageUrl ?? '');
    setParentId(category.parentId ?? '');
    setSortOrder(String(category.sortOrder));
    setIsActive(category.isActive);
    setPurchaseMode(category.purchaseMode ?? 'CART');
    setAllowsRent(category.allowsRent ?? false);
    setAttributes(category.attributes ?? []);
  }, [category]);

  const parentOptions = useMemo(() => {
    const flat = (cats: Category[] | undefined, depth = 0): { c: Category; depth: number }[] =>
      (cats ?? []).flatMap((c) => [{ c, depth }, ...flat(c.children, depth + 1)]);
    // En edicion, excluir la propia categoria y sus descendientes
    const all = flat(categories);
    if (!isEdit || !category) return all;
    const descendantIds = new Set<string>();
    const collect = (cats: Category[] | undefined) => {
      for (const c of cats ?? []) {
        if (c.id === category.id) {
          const gather = (cc: Category) => {
            descendantIds.add(cc.id);
            cc.children?.forEach(gather);
          };
          gather(c);
        } else collect(c.children);
      }
    };
    collect(categories);
    descendantIds.add(category.id);
    return all.filter(({ c }) => !descendantIds.has(c.id));
  }, [categories, isEdit, category]);

  const save = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      isEdit ? api.patch(`/admin/categories/${id}`, body) : api.post('/admin/categories', body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      router.push('/admin/categorias');
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : 'Error al guardar'),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    save.mutate({
      name,
      slug: slug || undefined,
      description: description || undefined,
      imageUrl: imageUrl || undefined,
      parentId: parentId || null,
      sortOrder: Number(sortOrder) || 0,
      isActive,
      purchaseMode,
      allowsRent,
      attributes,
    });
  };

  if (isEdit && isLoading) {
    return <div className="h-96 animate-pulse rounded-xl bg-slate-200" />;
  }

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{isEdit ? 'Editar categoria' : 'Nueva categoria'}</h1>
        <Link href="/admin/categorias" className="text-sm text-slate-500 hover:text-brand-600">
          ← Volver
        </Link>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Nombre *</label>
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Slug (URL)</label>
            <input
              className={inputClass}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="se genera del nombre"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Categoria padre (opcional)</label>
            <select className={inputClass} value={parentId} onChange={(e) => setParentId(e.target.value)}>
              <option value="">— Raiz —</option>
              {parentOptions.map(({ c, depth }) => (
                <option key={c.id} value={c.id}>
                  {'— '.repeat(depth)}
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Orden</label>
            <input
              type="number"
              className={inputClass}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Descripcion</label>
          <textarea
            rows={2}
            className={inputClass}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">URL de imagen (opcional)</label>
          <input
            className={inputClass}
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Modo de compra</label>
            <select
              className={inputClass}
              value={purchaseMode}
              onChange={(e) => setPurchaseMode(e.target.value as PurchaseMode)}
            >
              <option value="CART">Carrito (varios productos)</option>
              <option value="INQUIRY">Solo consulta (WhatsApp)</option>
            </select>
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={allowsRent}
                onChange={(e) => setAllowsRent(e.target.checked)}
                className="h-4 w-4"
              />
              Permite publicaciones de alquiler
            </label>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4" />
          Categoria activa (visible en la web)
        </label>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <CategoryAttributeEditor attributes={attributes} onChange={setAttributes} />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded-lg bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {save.isPending ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear categoria'}
        </button>
        <Link href="/admin/categorias" className="rounded-lg border border-slate-300 px-6 py-2.5 font-medium hover:bg-slate-50">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
