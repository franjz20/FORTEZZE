import type { Metadata } from 'next';
import './globals.css';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Providers from '../components/Providers';

export const metadata: Metadata = {
  title: {
    default: 'FORTEZZE',
    template: '%s | FORTEZZE',
  },
  description: 'Marketplace: automotores, inmuebles, antigüedades, joyas, celulares y más. Contacto directo por WhatsApp.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
