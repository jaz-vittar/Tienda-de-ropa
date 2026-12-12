import { Router } from 'express';
import { z } from 'zod';
import { query, pool } from '../db.js';
import { verificarToken } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { obtenerPedido } from '../servicios/pedidos.js';
import { formatoListado } from '../servicios/productos.js';
import { idValido, noEncontrado } from '../utils/errores.js';
import { formatoUsuario } from './auth.js';

const router = Router();
router.use(verificarToken);   // todo lo de /cuenta necesita sesión

router.get('/pedidos', async (req, res) => {
    const { rows } = await query('SELECT id FROM pedidos WHERE usuario_id = $1 ORDER BY creado_en DESC', [req.usuario.id]);
    const pedidos = await Promise.all(rows.map((r) => obtenerPedido(pool, r.id, { conHistorial: false })));
    res.json(pedidos);
});

router.get('/pedidos/:id', async (req, res) => {
    const pedido = await obtenerPedido(pool, idValido(req.params.id));
    if (pedido.usuarioId !== req.usuario.id) throw noEncontrado('El pedido');   // no es suyo
    res.json(pedido);
});

router.put('/', validar(z.object({
    nombre: z.string().trim().min(2, 'Ingresá tu nombre'),
    telefono: z.string().trim().optional().nullable(),
})), async (req, res) => {
    const { rows } = await query(
        'UPDATE usuarios SET nombre = $2, telefono = $3 WHERE id = $1 RETURNING *',
        [req.usuario.id, req.body.nombre, req.body.telefono ?? null],
    );
    res.json({ usuario: formatoUsuario(rows[0]) });
});

router.get('/favoritos', async (req, res) => {
    const { rows } = await query(
        `SELECT p.id, p.slug, p.nombre, p.precio, p.precio_oferta, p.nuevo,
            (SELECT url FROM producto_imagenes i WHERE i.producto_id = p.id ORDER BY orden LIMIT 1) AS imagen,
            COALESCE((SELECT SUM(stock) FROM variantes v WHERE v.producto_id = p.id), 0)::int AS stock_total
         FROM favoritos f JOIN productos p ON p.id = f.producto_id
         WHERE f.usuario_id = $1 AND p.activo ORDER BY p.nombre`,
        [req.usuario.id],
    );
    res.json(rows.map((f) => formatoListado(f)));
});

router.post('/favoritos/:productoId', async (req, res) => {
    const id = idValido(req.params.productoId);
    const existe = await query('SELECT 1 FROM productos WHERE id = $1', [id]);
    if (!existe.rowCount) throw noEncontrado('El producto');
    await query('INSERT INTO favoritos (usuario_id, producto_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [req.usuario.id, id]);
    res.status(204).end();
});

router.delete('/favoritos/:productoId', async (req, res) => {
    await query('DELETE FROM favoritos WHERE usuario_id = $1 AND producto_id = $2', [req.usuario.id, idValido(req.params.productoId)]);
    res.status(204).end();
});

export default router;
