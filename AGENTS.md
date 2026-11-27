# AGENTS.md — Fortezze

## Comandos

- Install: `pnpm install` (raiz del monorepo)
- Dev: `pnpm dev` (api :4000 + web :5173) — requiere DB corriendo
- DB sin Docker: `node scripts/embedded-db.mjs setup` (postgres embebido, puerto 5433, datos en `.pgdata/`)
- DB con Docker: `pnpm db:up` (postgres:5432 + redis:6379)
- Build: `pnpm build` · Lint: `pnpm lint` · Tests: `pnpm test` (vitest en apps/api)
- Migraciones Prisma: `pnpm --filter @fortezze/api exec prisma migrate dev` (requiere DATABASE_URL válida)
- Seed: `pnpm db:seed`
- Next.js: páginas públicas son server components con ISR (`revalidate` en `apiGet`); filtros del catálogo via searchParams. `/api/*` en el browser pasa por el route handler `app/api/[...path]` que proxea al API e inyecta el JWT desde la cookie httpOnly `fortezze_token` (login en `app/api/auth/login`). `API_INTERNAL_URL` en `apps/web/.env` apunta al API.

## Convenciones

- TypeScript estricto en ambos apps; español en UI y comentarios de dominio.
- API: NestJS 11, Prisma 6, validación con class-validator en DTOs, guards JWT en endpoints `/admin/*` y `/uploads/*`.
- Moneda: `Product.currency` (ARS/USD, `Decimal(12,2)` en Prisma); `price` nullable = "a consultar". `Category.purchaseMode` (CART/INQUIRY) define si el producto usa carrito o solo consulta; `Category.allowsRent` habilita `Product.listingType` RENT.
- WhatsApp: siempre centralizar mensajes en `apps/api/src/whatsapp/whatsapp.service.ts` (backend) y `apps/web/src/lib/whatsapp.ts` (frontend) — mantener ambos sincronizados.
- Atributos de producto son dinámicos: definidos en `Category.attributes` (JSON), validados en backend (`ProductsService.validateAttributes`), renderizados en `apps/web/src/components/AttributeFields.tsx`.
- Secretos solo en `apps/api/.env` (gitignored). Nunca commitear `CLOUDINARY_API_SECRET`, `JWT_SECRET`, passwords.

## Notas

- `tsx`/esbuild NO emite decorator metadata de NestJS: usar `nest start`/`nest build` (nest-cli), nunca `tsx watch` para correr la API.
- Sin Redis la API funciona igual (cache en memoria); Redis solo mejora performance.
- Admin: usuario unico definido por env (`ADMIN_USER`/`ADMIN_PASSWORD` o `ADMIN_PASSWORD_HASH`).
