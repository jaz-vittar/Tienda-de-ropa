import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('Falta DATABASE_URL (copiá .env.example como .env)');

// Neon / Supabase piden SSL. La base local no.
export const pool = new pg.Pool({
    connectionString: url,
    max: Number(process.env.PG_POOL_MAX ?? 10),
    ssl: url.includes('sslmode=require') ? { rejectUnauthorized: false } : undefined,
});

// Atajo: const { rows } = await query('SELECT ... WHERE id = $1', [id])
export const query = (texto, params) => pool.query(texto, params);

// Corre fn(cliente) dentro de una transacción: si algo falla, se deshace todo.
export async function enTransaccion(fn) {
    const cliente = await pool.connect();
    try {
        await cliente.query('BEGIN');
        const resultado = await fn(cliente);
        await cliente.query('COMMIT');
        return resultado;
    } catch (error) {
        await cliente.query('ROLLBACK');
        throw error;
    } finally {
        cliente.release();
    }
}
