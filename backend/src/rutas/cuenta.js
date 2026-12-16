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

// dni: si no viene, queda el que estaba; null o "" lo borra. Se aceptan puntos (30.123.456).
router.put('/', validar(z.object({
    nombre: z.string().trim().min(2, 'Ingresá tu nombre'),
    telefono: z.string().trim().optional().nullable(),
    dni: z.string().trim().transform((d) => d.replace(/\./g, ''))
        .pipe(z.union([z.literal(''), z.string().regex(/^\d{7,8}$/, 'El DNI tiene 7 u 8 números')]))
        .optional().nullable(),
})), async (req, res) => {
    const { nombre, telefono, dni } = req.body;
    const { rows } = await query(
        `UPDATE usuarios SET nombre = $2, telefono = $3, dni = CASE WHEN $4 THEN $5 ELSE dni END
         WHERE id = $1 RETURNING *`,
        [req.usuario.id, nombre, telefono ?? null, dni !== undefined, dni || null],
    );
    res.json({ usuario: formatoUsuario(rows[0]) });
});

// Foto de perfil: data URL de una imagen chica (el front la recorta a 160 px, pesa pocos KB).
// Se guarda en la base para que aparezca desde cualquier compu.
router.put('/foto', validar(z.object({
    foto: z.string()
        .max(300_000, 'La foto es muy pesada (máx. ~200 KB)')
        .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/, 'Foto inválida (JPG, PNG o WEBP)'),
})), async (req, res) => {
    const { rows } = await query('UPDATE usuarios SET foto = $2 WHERE id = $1 RETURNING *', [req.usuario.id, req.body.foto]);
    if (!rows[0]) throw noEncontrado('El usuario');
    res.json({ usuario: formatoUsuario(rows[0]) });
});

router.delete('/foto', async (req, res) => {
    const { rows } = await query('UPDATE usuarios SET foto = NULL WHERE id = $1 RETURNING *', [req.usuario.id]);
    if (!rows[0]) throw noEncontrado('El usuario');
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
