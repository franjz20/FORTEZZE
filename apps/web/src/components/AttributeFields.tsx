import type { CategoryAttribute } from '../lib/types';

const inputClass = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm';

/** Renderiza inputs dinamicos para los atributos definidos por la categoria. */
export default function AttributeFields({
  schema,
  values,
  onChange,
}: {
  schema: CategoryAttribute[];
  values: Record<string, unknown>;
  onChange: (values: Record<string, unknown>) => void;
}) {
  if (!schema.length) return null;

  const set = (key: string, value: unknown) => onChange({ ...values, [key]: value });

  return (
    <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
      {schema.map((attr) => (
        <div key={attr.key} className={attr.type === 'textarea' ? 'sm:col-span-2' : ''}>
          <label className="mb-1 block text-sm font-medium">
            {attr.label}
            {attr.unit ? <span className="text-slate-400"> ({attr.unit})</span> : null}
            {attr.required && <span className="text-red-500"> *</span>}
          </label>
          {attr.type === 'select' ? (
            <select
              className={inputClass}
              value={String(values[attr.key] ?? '')}
              onChange={(e) => set(attr.key, e.target.value)}
            >
              <option value="">—</option>
              {(attr.options ?? []).map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          ) : attr.type === 'boolean' ? (
            <select
              className={inputClass}
              value={values[attr.key] === undefined ? '' : values[attr.key] ? 'true' : 'false'}
              onChange={(e) =>
                set(attr.key, e.target.value === '' ? undefined : e.target.value === 'true')
              }
            >
              <option value="">—</option>
              <option value="true">Si</option>
              <option value="false">No</option>
            </select>
          ) : attr.type === 'number' ? (
            <input
              type="number"
              className={inputClass}
              value={values[attr.key] === undefined ? '' : String(values[attr.key])}
              onChange={(e) => set(attr.key, e.target.value === '' ? undefined : Number(e.target.value))}
            />
          ) : attr.type === 'textarea' ? (
            <textarea
              rows={2}
              className={inputClass}
              value={String(values[attr.key] ?? '')}
              onChange={(e) => set(attr.key, e.target.value)}
            />
          ) : (
            <input
              type="text"
              className={inputClass}
              value={String(values[attr.key] ?? '')}
              onChange={(e) => set(attr.key, e.target.value)}
            />
          )}
        </div>
      ))}
    </div>
  );
}
