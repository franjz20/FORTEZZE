import type { Currency } from './types';

const ars = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });
const usd = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

/**
 * Formatea un precio segun su moneda.
 * - ARS -> "$ 1.234.567"
 * - USD -> "USD 1.234"
 * - null/undefined -> "Precio a consultar"
 */
export function formatPrice(
  price: number | string | null | undefined,
  currency: Currency = 'USD',
): string {
  if (price === null || price === undefined || price === '') return 'Precio a consultar';
  const n = typeof price === 'string' ? Number(price) : price;
  if (Number.isNaN(n)) return 'Precio a consultar';
  return currency === 'ARS' ? `$ ${ars.format(n)}` : `USD ${usd.format(n)}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
