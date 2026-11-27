import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold">Pagina no encontrada</h1>
      <p className="mt-2 text-slate-500">
        La pagina que buscas no existe o fue movida.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Ir al inicio
        </Link>
        <Link
          href="/catalogo"
          className="rounded-lg border border-slate-300 px-6 py-3 font-medium hover:bg-slate-50"
        >
          Ver catalogo
        </Link>
      </div>
    </div>
  );
}
