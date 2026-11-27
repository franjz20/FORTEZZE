# Fortezze

Marketplace con catalogo de productos (muebles, electrodomesticos, alquileres, motos, vehiculos, joyas, etc.) y contacto directo por WhatsApp. Sin pagos ni cuentas de cliente: el comprador arma un carrito y envia el pedido por WhatsApp.

## Stack

- **Monorepo pnpm** — `apps/api` (NestJS + Prisma + PostgreSQL + Redis opcional) y `apps/web` (React + TypeScript + Tailwind + Vite)
- **Base de datos:** PostgreSQL (Prisma ORM)
- **Cache:** Redis si `REDIS_URL` esta definida; si no, memoria
- **Imagenes:** Cloudinary (uploads firmados desde el backend)
- **Contacto:** links `wa.me` con mensaje pre-armado (listo para migrar a WhatsApp Cloud API)

## Requisitos

- Node.js >= 20 y pnpm (`npm i -g pnpm`)
- Para la base de datos, una de estas opciones:
  - **Postgres embebido (recomendado, sin Docker):** `node scripts/embedded-db.mjs setup`
  - **Docker:** `pnpm db:up` (levanta postgres:5432 + redis:6379)

## Inicio rapido

```bash
pnpm install

# Opcion A: postgres embebido (descarga binarios la primera vez, puerto 5433)
node scripts/embedded-db.mjs setup   # queda corriendo en background

# Opcion B: docker
pnpm db:up                           # postgres en 5432 + redis
# -> en apps/api/.env poner DATABASE_URL con puerto 5432

pnpm dev        # api en :4000, web en :5173
```

- Web: http://localhost:5173
- API: http://localhost:4000/api (health: `/api/health`)
- Admin: http://localhost:5173/admin — usuario `admin` / password `admin123` (configurable en `apps/api/.env`)

## Scripts utiles

| Comando | Descripcion |
|---|---|
| `pnpm dev` | Corre api + web en paralelo |
| `pnpm build` | Build de produccion de ambos |
| `pnpm lint` | ESLint en todo el repo |
| `pnpm test` | Tests unitarios (api) |
| `pnpm db:up` | Levanta postgres+redis con Docker |
| `pnpm db:seed` | Carga categorias y productos demo |
| `node scripts/embedded-db.mjs start/stop/setup` | Postgres embebido sin Docker |

## Variables de entorno

Copiar `.env.example` a `apps/api/.env` y completar:

- `DATABASE_URL`, `REDIS_URL` (opcional), `PORT`, `CORS_ORIGIN`
- `ADMIN_USER`, `ADMIN_PASSWORD` (o `ADMIN_PASSWORD_HASH` bcrypt para prod), `JWT_SECRET`, `JWT_EXPIRES_IN`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `WHATSAPP_BUSINESS_NUMBER` — numero del negocio solo digitos, formato internacional sin `+` (ej: `5491123456789`)
- `SITE_NAME`

En el frontend: `apps/web/.env` → `VITE_API_URL` (default `/api`, proxied por Vite en dev).

## Estructura

```
apps/api/src/
  auth/           login JWT (usuario unico por env)
  categories/     CRUD + schema de atributos dinamicos por categoria
  products/       CRUD + busqueda/filtros/orden/paginacion + stock
  uploads/        firma Cloudinary (el API_SECRET nunca sale del server)
  consultations/  log de contactos WhatsApp -> metricas
  admin/          stats, listado de consultas, export CSV
  cache/          Redis con fallback en memoria
  whatsapp/       builders de mensajes wa.me (punto unico para Cloud API futura)
apps/web/src/
  pages/          Home, Catalog, ProductDetail, Cart, admin/*
  components/     ProductCard, CatalogFilters, ConsultDialog, ImageUploader, etc.
  store/          cart (zustand+persist), auth
  lib/            api client, whatsapp builders, formatters
```

## Deploy sugerido (free tier)

- **Web:** Vercel o Cloudflare Pages (`pnpm --filter @fortezze/web build`)
- **API:** Fly.io / Railway / Render — `apps/api/Dockerfile` (incluye `prisma migrate deploy` al arrancar)
- **Postgres:** Neon / Supabase
- **Redis:** Upstash (opcional, hay fallback en memoria)
- **Imagenes:** Cloudinary free

## Roadmap

- WhatsApp Cloud API (Meta): el modulo `apps/api/src/whatsapp` ya centraliza los mensajes; agregar un provider que envie templates por Graph API y notifique al admin cada consulta.
- SSR/SEO si el cliente necesita posicionar en Google (evaluar migrar web a Next.js).
- Rate limiting con store Redis (`@nestjs/throttler`) para endpoints publicos.
- Carrito persistente server-side si se quieren cuentas de cliente.

## Licencia

Privado — proyecto para cliente.
