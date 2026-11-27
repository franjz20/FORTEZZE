import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type WhatsAppCurrency = 'ARS' | 'USD';
export type WhatsAppListingType = 'SALE' | 'RENT';

export interface WhatsAppProduct {
  title: string;
  price: number | string | null;
  currency?: WhatsAppCurrency;
  listingType?: WhatsAppListingType;
  slug?: string;
  condition?: string;
  location?: string | null;
}

export interface WhatsAppCartItem {
  title: string;
  qty: number;
  price: number | string | null;
  currency?: WhatsAppCurrency;
}

/**
 * Punto unico de verdad para los mensajes de WhatsApp.
 * Hoy genera links wa.me; cuando se migre a WhatsApp Cloud API (Meta),
 * este servicio se convierte en el provider que envia templates por Graph API.
 * Mantener sincronizado con apps/web/src/lib/whatsapp.ts.
 */
@Injectable()
export class WhatsAppService {
  constructor(private readonly config: ConfigService) {}

  get businessNumber(): string {
    return this.config.get<string>('WHATSAPP_BUSINESS_NUMBER') || '';
  }

  formatPrice(price: number | string | null | undefined, currency: WhatsAppCurrency = 'USD'): string {
    if (price === null || price === undefined || price === '') return 'Precio a consultar';
    const n = typeof price === 'string' ? Number(price) : price;
    if (Number.isNaN(n)) return 'Precio a consultar';
    if (currency === 'ARS') {
      return `$ ${n.toLocaleString('es-AR', { maximumFractionDigits: 0 })}`;
    }
    return `USD ${n.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  }

  buildProductMessage(product: WhatsAppProduct, note?: string): string {
    const lines = [
      product.listingType === 'RENT'
        ? 'Hola, me interesa este alquiler:'
        : 'Hola, me interesa este producto:',
      '',
      `*${product.title}*`,
      `Precio: ${this.formatPrice(product.price, product.currency)}`,
    ];
    if (product.listingType === 'RENT') lines.push('Tipo: Alquiler');
    if (product.condition) {
      lines.push(`Condicion: ${product.condition === 'NEW' ? 'Nuevo' : 'Usado'}`);
    }
    if (product.location) lines.push(`Ubicacion: ${product.location}`);
    if (product.slug) lines.push(`Ref: ${product.slug}`);
    if (note?.trim()) {
      lines.push('', `Nota: ${note.trim()}`);
    }
    lines.push('', 'Enviado desde la web.');
    return lines.join('\n');
  }

  buildCartMessage(items: WhatsAppCartItem[], buyer?: { name?: string; phone?: string }): string {
    const totals = new Map<WhatsAppCurrency, number>();
    const consultItems: string[] = [];
    const lines = ['Hola, quiero consultar por estos productos:', ''];
    items.forEach((item, idx) => {
      const currency = item.currency ?? 'USD';
      if (item.price === null || item.price === undefined) {
        lines.push(`${idx + 1}. ${item.title} x${item.qty} - precio a consultar`);
        consultItems.push(item.title);
      } else {
        const unit = typeof item.price === 'string' ? Number(item.price) : item.price;
        lines.push(`${idx + 1}. ${item.title} x${item.qty} - ${this.formatPrice(unit * item.qty, currency)}`);
        totals.set(currency, (totals.get(currency) ?? 0) + unit * item.qty);
      }
    });
    lines.push('');
    for (const [currency, total] of totals) {
      lines.push(`*Total estimado ${currency}: ${this.formatPrice(total, currency)}*`);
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

  buildWhatsAppUrl(message: string): string {
    const number = this.businessNumber.replace(/\D/g, '');
    if (!number) return '#';
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }

  productUrl(product: WhatsAppProduct, note?: string): string {
    return this.buildWhatsAppUrl(this.buildProductMessage(product, note));
  }

  cartUrl(items: WhatsAppCartItem[], buyer?: { name?: string; phone?: string }): string {
    return this.buildWhatsAppUrl(this.buildCartMessage(items, buyer));
  }
}
