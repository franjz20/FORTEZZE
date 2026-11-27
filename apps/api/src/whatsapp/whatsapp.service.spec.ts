import { describe, expect, it } from 'vitest';
import { WhatsAppService } from './whatsapp.service';

const service = new WhatsAppService({
  get: (key: string) => (key === 'WHATSAPP_BUSINESS_NUMBER' ? '5491123456789' : undefined),
} as never);

describe('WhatsAppService', () => {
  it('arma mensaje de producto con precio formateado', () => {
    const msg = service.buildProductMessage({
      title: 'Sillon de cuero',
      price: 850,
      condition: 'USED',
      location: 'Asuncion',
      slug: 'sillon-cuero',
    });
    expect(msg).toContain('*Sillon de cuero*');
    expect(msg).toContain('USD 850');
    expect(msg).toContain('Usado');
    expect(msg).toContain('Asuncion');
  });

  it('agrega nota si viene', () => {
    const msg = service.buildProductMessage({ title: 'X', price: 10 }, '  lo puedo ver hoy?  ');
    expect(msg).toContain('Nota: lo puedo ver hoy?');
  });

  it('arma mensaje de carrito con total', () => {
    const msg = service.buildCartMessage([
      { title: 'A', qty: 2, price: 100 },
      { title: 'B', qty: 1, price: 50 },
    ]);
    expect(msg).toContain('A x2 - USD 200');
    expect(msg).toContain('B x1 - USD 50');
    expect(msg).toContain('Total estimado USD: USD 250');
  });

  it('genera URL wa.me con numero limpio y texto encodeado', () => {
    const url = service.productUrl({ title: 'Hola mundo', price: 1 });
    expect(url.startsWith('https://wa.me/5491123456789?text=')).toBe(true);
    expect(url).toContain(encodeURIComponent('Hola mundo'));
  });

  it('devuelve # si no hay numero configurado', () => {
    const empty = new WhatsAppService({ get: () => '' } as never);
    expect(empty.buildWhatsAppUrl('hola')).toBe('#');
  });
});
