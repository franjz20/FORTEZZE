import { Link } from 'react-router-dom';
import { useSiteConfig, waUrl } from '../lib/whatsapp';

export default function Footer() {
  const { data: config } = useSiteConfig();
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="text-lg font-extrabold text-brand-700">{config?.siteName || 'Fortezze'}</p>
          <p className="mt-2 text-sm text-slate-500">
            Marketplace con miles de productos. Comprá fácil y contactanos directo por WhatsApp.
          </p>
        </div>
        <div>
          <p className="font-semibold">Categorias</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-500">
            <li><Link className="hover:text-brand-600" to="/catalogo?category=automotores">Automotores</Link></li>
            <li><Link className="hover:text-brand-600" to="/catalogo?category=inmuebles">Inmuebles</Link></li>
            <li><Link className="hover:text-brand-600" to="/catalogo?category=antiguedades">Antigüedades</Link></li>
            <li><Link className="hover:text-brand-600" to="/catalogo?category=joyas">Joyas</Link></li>
            <li><Link className="hover:text-brand-600" to="/catalogo?category=celulares">Celulares</Link></li>
            <li><Link className="hover:text-brand-600" to="/catalogo?category=muebles">Muebles</Link></li>
            <li><Link className="hover:text-brand-600" to="/catalogo?category=deportes">Deportes</Link></li>
            <li><Link className="hover:text-brand-600" to="/catalogo?category=servicios">Servicios</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">Contacto</p>
          <a
            href={waUrl('Hola! Necesito ayuda con la web.', config)}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block rounded-full bg-whatsapp px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Escribinos por WhatsApp
          </a>
        </div>
      </div>
      <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} {config?.siteName || 'Fortezze'}. Todos los derechos reservados.
      </div>
    </footer>
  );
}
