#!/usr/bin/env node
/**
 * PostgreSQL embebido para desarrollo SIN Docker.
 *
 * Uso:
 *   node scripts/embedded-db.mjs init     -> crea el cluster (primera vez)
 *   node scripts/embedded-db.mjs start    -> inicia postgres y lo deja corriendo
 *   node scripts/embedded-db.mjs stop     -> detiene postgres
 *   node scripts/embedded-db.mjs setup    -> init + start + db push + seed
 *
 * Los datos persisten en ./.pgdata. La API debe usar:
 *   DATABASE_URL="postgresql://fortezze:fortezze@localhost:5433/fortezze"
 */
import { spawnSync } from 'node:child_process';
import EmbeddedPostgres from 'embedded-postgres';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const apiDir = path.join(root, 'apps', 'api');

const pg = new EmbeddedPostgres({
  databaseDir: path.join(root, '.pgdata'),
  user: 'fortezze',
  password: 'fortezze',
  port: 5433,
  persistent: true,
});

const command = process.argv[2] ?? 'start';

async function ensureDb() {
  try {
    await pg.createDatabase('fortezze');
    console.log('Base "fortezze" creada.');
  } catch {
    console.log('Base "fortezze" ya existe.');
  }
}

async function main() {
  if (command === 'stop') {
    await pg.stop();
    console.log('Postgres detenido.');
    return;
  }

  if (command === 'init') {
    await pg.initialise();
    console.log('Cluster inicializado en ./.pgdata');
    return;
  }

  await pg.initialise();
  await pg.start();
  await ensureDb();
  console.log('Postgres embebido corriendo en puerto 5433');

  if (command === 'setup') {
    const env = { ...process.env, DATABASE_URL: 'postgresql://fortezze:fortezze@localhost:5433/fortezze' };
    const res = spawnSync('pnpm', ['exec', 'prisma', 'db', 'push'], {
      cwd: apiDir,
      stdio: 'inherit',
      shell: true,
      env,
    });
    if (res.status !== 0) process.exit(res.status ?? 1);
    const seed = spawnSync('pnpm', ['run', 'seed'], {
      cwd: apiDir,
      stdio: 'inherit',
      shell: true,
      env,
    });
    if (seed.status !== 0) process.exit(seed.status ?? 1);
  }

  if (command === 'start' || command === 'setup') {
    console.log('Postgres activo. Ctrl+C para detener.');
    const shutdown = async () => {
      await pg.stop();
      process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    setInterval(() => {}, 1 << 30);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
