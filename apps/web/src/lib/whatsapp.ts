import type { Currency, Product, SiteConfig } from './types';
import { formatPrice } from './format';

/**
 * Builders puros de mensajes/links de WhatsApp.
 * Usados tanto en cliente (componentes) como en servidor (metadata, CTAs).
 * Mantener sincronizado con apps/api/src/whatsapp/whatsapp.service.ts.
 */

function waNumber(config?: SiteConfig): string {
  return (config?.whatsappNumber || '').replace(/\D/g, '');
}

export function buildProductMessage(product: Product, note?: string): string {
  const lines = [
    product.listingType === 'RENT'
      ? 'Hola, me interesa este alquiler:'
      : 'Hola, me interesa este producto:',
    '',
    `*${product.title}*`,
    `Precio: ${formatPrice(product.price, product.currency)}`,
  ];
  if (product.listingType === 'RENT') lines.push('Tipo: Alquiler');
  lines.push(`Condicion: ${product.condition === 'NEW' ? 'Nuevo' : 'Usado'}`);
  if (product.location) lines.push(`Ubicacion: ${product.location}`);
  lines.push(`Ref: ${product.slug}`);
  if (note?.trim()) lines.push('', `Nota: ${note.trim()}`);
  lines.push('', 'Enviado desde la web.');
  return lines.join('\n');
}

export interface CartMessageItem {
  title: string;
  qty: number;
  price: number | null;
  currency: Currency;
}

export function buildCartMessage(
  items: CartMessageItem[],
  buyer?: { name?: string; phone?: string },
): string {
  const totals = new Map<Currency, number>();
  const consultItems: string[] = [];

  const lines = ['Hola, quiero consultar por estos productos:', ''];
  items.forEach((item, idx) => {
    const line =
      item.price === null
        ? `${idx + 1}. ${item.title} x${item.qty} - precio a consultar`
        : `${idx + 1}. ${item.title} x${item.qty} - ${formatPrice(item.price * item.qty, item.currency)}`;
    lines.push(line);
    if (item.price !== null) {
      totals.set(item.currency, (totals.get(item.currency) ?? 0) + item.price * item.qty);
    } else {
      consultItems.push(item.title);
    }
  });

  lines.push('');
  for (const [currency, total] of totals) {
    lines.push(`*Total estimado ${currency}: ${formatPrice(total, currency)}*`);
  }
  if (consultItems.length) {
    lines.push(`*${consultItems.length} item(s) con precio a consultar*`);
  }
  lines.push('');
  if (buyer?.name) lines.push(`Nombre: ${buyer.name}`);
  if (buyer?.phone) lines.push(`Telefono: ${buyer.phone}`);
  lines.push('', 'Enviado desde la web.');
  return lines.join('\n');
}

export function waUrl(message: string, config?: SiteConfig): string {
  const number = waNumber(config);
  if (!number) return '#';
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function productConsultUrl(product: Product, note: string | undefined, config?: SiteConfig): string {
  return waUrl(buildProductMessage(product, note), config);
}

export function cartConsultUrl(
  items: CartMessageItem[],
  buyer: { name?: string; phone?: string } | undefined,
  config?: SiteConfig,
): string {
  return waUrl(buildCartMessage(items, buyer), config);
}
