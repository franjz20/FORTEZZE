import type { CategoryAttribute, AttributeType } from '../lib/types';

const inputClass = 'rounded-lg border border-slate-300 px-2 py-1.5 text-sm';
const TYPES: { value: AttributeType; label: string }[] = [
  { value: 'text', label: 'Texto' },
  { value: 'number', label: 'Numero' },
  { value: 'select', label: 'Seleccion (opciones)' },
  { value: 'boolean', label: 'Si/No' },
  { value: 'textarea', label: 'Texto largo' },
];

/** Editor visual del schema de atributos de una categoria. */
export default function CategoryAttributeEditor({
  attributes,
  onChange,
}: {
  attributes: CategoryAttribute[];
  onChange: (attrs: CategoryAttribute[]) => void;
}) {
  const update = (i: number, patch: Partial<CategoryAttribute>) =>
    onChange(attributes.map((a, j) => (j === i ? { ...a, ...patch } : a)));

  const add = () =>
    onChange([...attributes, { key: '', label: '', type: 'text', required: false }]);

  const remove = (i: number) => onChange(attributes.filter((_, j) => j !== i));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">Atributos del producto</label>
        <button
          type="button"
          onClick={add}
          className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold hover:bg-slate-200"
        >
          + Agregar atributo
        </button>
      </div>
      {attributes.length === 0 && (
        <p className="text-xs text-slate-400">
          Sin atributos: el formulario de producto solo pedira titulo, precio, descripcion e imagenes.
        </p>
      )}
      {attributes.map((attr, i) => (
        <div key={i} className="grid grid-cols-12 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <input
            className={`${inputClass} col-span-3`}
            placeholder="Clave (ej: ano)"
            value={attr.key}
            onChange={(e) => update(i, { key: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
          />
          <input
            className={`${inputClass} col-span-3`}
            placeholder="Etiqueta (ej: Año)"
            value={attr.label}
            onChange={(e) => update(i, { label: e.target.value })}
          />
          <select
            className={`${inputClass} col-span-2`}
            value={attr.type}
            onChange={(e) => update(i, { type: e.target.value as AttributeType })}
          >
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          <input
            className={`${inputClass} col-span-2`}
            placeholder="Unidad (opcional)"
            value={attr.unit ?? ''}
            onChange={(e) => update(i, { unit: e.target.value || undefined })}
          />
          <label className="col-span-1 flex items-center gap-1 text-xs">
            <input
              type="checkbox"
              checked={!!attr.required}
              onChange={(e) => update(i, { required: e.target.checked })}
            />
            Req.
          </label>
          {attr.type === 'select' && (
            <input
              className={`${inputClass} col-span-11 ml-1`}
              placeholder="Opciones separadas por coma (ej: Oro,Plata,Acero)"
              value={(attr.options ?? []).join(',')}
              onChange={(e) =>
                update(i, {
                  options: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
            />
          )}
          <button
            type="button"
            onClick={() => remove(i)}
            className="col-span-1 justify-self-end text-sm text-red-500 hover:text-red-700"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
