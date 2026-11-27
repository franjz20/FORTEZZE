// Schema de un atributo configurable de categoria.
// El admin define estos campos al crear/editar una categoria y el frontend
// renderiza el formulario de producto de forma dinamica.
export type AttributeType = 'text' | 'number' | 'select' | 'boolean' | 'textarea';

export interface CategoryAttribute {
  key: string;
  label: string;
  type: AttributeType;
  required?: boolean;
  options?: string[]; // solo para type=select
  unit?: string; // ej: "km", "m2", "litros"
}

export function slugify(text: string): string {
  return text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function uniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const root = slugify(base) || 'item';
  let slug = root;
  let i = 1;
  while (await exists(slug)) {
    slug = `${root}-${++i}`;
  }
  return slug;
}

export function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return '';
  let s = value instanceof Date ? value.toISOString() : String(value);
  // Evita que Excel interprete texto del visitante como fórmula
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}
