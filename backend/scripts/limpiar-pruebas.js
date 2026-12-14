// Borra los pedidos que deja `npm run probar` (contacto "Prueba automática", ya cancelados,
// así el stock ya volvió) y descuenta el uso de cupón que sumó cada uno.
// Uso: npm run limpiar-pruebas  (usa la DATABASE_URL del .env)
import { enTransaccion, pool } from '../src/db.js';

const NOMBRE = 'Prueba automática';

const borrados = await enTransaccion(async (tx) => {
    const { rows } = await tx.query(
        `DELETE FROM pedidos WHERE contacto_nombre = $1 AND estado = 'cancelado' RETURNING id, cupon_codigo`,
        [NOMBRE],
    );
    const usosPorCupon = {};
    for (const { cupon_codigo: codigo } of rows) if (codigo) usosPorCupon[codigo] = (usosPorCupon[codigo] ?? 0) + 1;
    for (const [codigo, usos] of Object.entries(usosPorCupon)) {
        await tx.query('UPDATE cupones SET usos = GREATEST(usos - $2, 0) WHERE codigo = $1', [codigo, usos]);
    }
    return rows;
});

console.log(borrados.length
    ? `✔ Borrados ${borrados.length} pedidos de prueba: ${borrados.map((p) => p.id).join(', ')}`
    : '✔ No había pedidos de prueba para borrar');
await pool.end();
