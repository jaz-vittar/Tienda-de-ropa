// Crea las tablas (schema.sql) y carga los datos de prueba (seed.sql).
// OJO: borra todo lo que haya. Uso: npm run db:init
import { readFile } from 'node:fs/promises';
import pg from 'pg';

if (!process.env.DATABASE_URL) {
    console.error('Falta DATABASE_URL (copiá .env.example como .env)');
    process.exit(1);
}

const cliente = new pg.Client({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL.includes('sslmode=require') ? { rejectUnauthorized: false } : undefined,
});

await cliente.connect();
try {
    for (const archivo of ['schema.sql', 'seed.sql']) {
        const sql = await readFile(new URL(`../sql/${archivo}`, import.meta.url), 'utf8');
        await cliente.query(sql);
        console.log(`✔ ${archivo}`);
    }
    console.log('Base lista.');
} catch (error) {
    console.error('Error cargando la base:', error.message);
    process.exitCode = 1;
} finally {
    await cliente.end();
}
