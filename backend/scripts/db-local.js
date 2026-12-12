// Base PostgreSQL local sin instalar nada (PGlite). Solo para desarrollo.
// Dejala corriendo en una terminal y en otra usá `npm run db:init` y `npm run dev`.
// Los datos quedan guardados en la carpeta backend/pgdata.
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const PUERTO = Number(process.env.DB_PORT ?? 5433);

const db = await PGlite.create('./pgdata');
const servidor = new PGLiteSocketServer({ db, port: PUERTO, host: '127.0.0.1' });
await servidor.start();
console.log(`PostgreSQL local (PGlite) escuchando en 127.0.0.1:${PUERTO}`);
console.log(`DATABASE_URL=postgres://postgres:postgres@127.0.0.1:${PUERTO}/postgres`);

const cerrar = async () => {
    await servidor.stop();
    await db.close();
    process.exit(0);
};
process.on('SIGINT', cerrar);
process.on('SIGTERM', cerrar);
