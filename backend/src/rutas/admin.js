import { Router } from 'express';
import { z } from 'zod';
import { enTransaccion, pool, query } from '../db.js';
import { verificarRol, verificarToken } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { cambiarEstado, obtenerPedido } from '../servicios/pedidos.js';
import { listarProductos, obtenerProducto } from '../servicios/productos.js';
import { ESTADOS_PEDIDO, ROLES_ADMIN, STOCK_BAJO, TALLES } from '../utils/constantes.js';
import { ApiError, idValido, noEncontrado } from '../utils/errores.js';
import { filtrosProductos } from './catalogo.js';

const router = Router();
router.use(verificarToken, verificarRol(...ROLES_ADMIN));   // todo /admin: sesión + rol de staff

// Ventas = pedidos pagados en adelante (no cuenta pendientes ni cancelados)
const VENDIDO = "estado NOT IN ('pendiente_pago', 'cancelado')";
const HOY_AR = "(now() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date";
const FECHA_AR = "(creado_en AT TIME ZONE 'America/Argentina/Buenos_Aires')::date";

// ---------- Dashboard ----------

router.get('/dashboard', async (_req, res) => {
    const [resumen, porDia, stockBajo] = await Promise.all([
        query(`SELECT
                COALESCE(SUM(total) FILTER (WHERE ${VENDIDO} AND ${FECHA_AR} = ${HOY_AR}), 0)::int AS "ventasHoy",
                COALESCE(SUM(total) FILTER (WHERE ${VENDIDO} AND date_trunc('month', ${FECHA_AR}) = date_trunc('month', ${HOY_AR})), 0)::int AS "ventasMes",
                COALESCE(ROUND(AVG(total) FILTER (WHERE ${VENDIDO} AND date_trunc('month', ${FECHA_AR}) = date_trunc('month', ${HOY_AR}))), 0)::int AS "ticketPromedio",
                COUNT(*) FILTER (WHERE estado IN ('pagado', 'en_preparacion'))::int AS "pedidosPendientes"
               FROM pedidos`),
        // Últimos 30 días, con 0 los días sin ventas (para el gráfico)
        query(`SELECT to_char(d, 'YYYY-MM-DD') AS fecha, COALESCE(SUM(p.total), 0)::int AS total
               FROM generate_series(${HOY_AR} - 29, ${HOY_AR}, interval '1 day') AS d
               LEFT JOIN pedidos p ON (p.creado_en AT TIME ZONE 'America/Argentina/Buenos_Aires')::date = d::date AND p.${VENDIDO}
               GROUP BY d ORDER BY d`),
        query(`SELECT v.producto_id AS "productoId", p.nombre, v.color, v.talle, v.stock
               FROM variantes v JOIN productos p ON p.id = v.producto_id
               WHERE p.activo AND v.stock <= $1 ORDER BY v.stock, p.nombre LIMIT 20`, [STOCK_BAJO]),
    ]);
    res.json({ ...resumen.rows[0], ventasPorDia: porDia.rows, stockBajo: stockBajo.rows });
});

// ---------- Productos ----------

router.get('/productos', validar(filtrosProductos.extend({
    activo: z.enum(['true', 'false']).optional().transform((v) => (v === undefined ? undefined : v === 'true')),
}), 'query'), async (req, res) => {
    res.json(await listarProductos(req.datos, { admin: true }));
});

router.get('/productos/:id', async (req, res) => {
    res.json(await obtenerProducto({ id: idValido(req.params.id) }, { admin: true }));
});

// URL completa o ruta de public/ del front (/img/productos/...)
const urlImagen = z.string().trim().regex(/^(https?:\/\/|\/)\S+$/, 'URL de imagen inválida');

const esquemaProducto = z.object({
    nombre: z.string().trim().min(2, 'Ingresá el nombre'),
    descripcion: z.string().trim().optional().default(''),
    categoriaId: z.number().int().positive().nullable().optional(),
    precio: z.number().int().positive('El precio tiene que ser mayor a 0'),
    precioOferta: z.number().int().positive().nullable().optional(),
    nuevo: z.boolean().optional().default(false),
    destacado: z.boolean().optional().default(false),
    activo: z.boolean().optional().default(true),
    colores: z.array(z.object({ nombre: z.string().trim().min(1), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color hex inválido') }))
        .min(1, 'Agregá al menos un color'),
    talles: z.array(z.enum(TALLES)).min(1, 'Agregá al menos un talle'),
    stock: z.record(z.string(), z.number().int().nonnegative()).optional().default({}),   // { "Arena|XS": 3 }
    // Cada foto: "url" (va en todos los colores) o { url, color } (solo en ese color)
    imagenes: z.array(z.union([
        urlImagen.transform((url) => ({ url, color: null })),
        z.object({ url: urlImagen, color: z.string().trim().min(1).nullable().optional().transform((c) => c ?? null) }),
    ])).optional().default([]),
    detalles: z.array(z.object({ titulo: z.string().min(1), texto: z.string().min(1) })).optional().default([]),
}).refine((p) => p.precioOferta == null || p.precioOferta < p.precio, {
    path: ['precioOferta'], message: 'La oferta tiene que ser menor al precio',
});

// "Vestido Midi de Lino" → "vestido-midi-de-lino" (igual que aSlug del front)
const aSlug = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Guarda producto + fotos + colores + variantes en una transacción
async function guardarProducto(tx, id, datos) {
    const valores = [datos.nombre, datos.descripcion, datos.categoriaId ?? null, datos.precio, datos.precioOferta ?? null,
        datos.nuevo, datos.destacado, datos.activo, JSON.stringify(datos.detalles)];

    if (id) {
        const { rowCount } = await tx.query(
            `UPDATE productos SET nombre = $1, descripcion = $2, categoria_id = $3, precio = $4, precio_oferta = $5,
                nuevo = $6, destacado = $7, activo = $8, detalles = $9 WHERE id = $10`, [...valores, id]);
        if (!rowCount) throw noEncontrado('El producto');
    } else {
        const { rows } = await tx.query(
            `INSERT INTO productos (slug, nombre, descripcion, categoria_id, precio, precio_oferta, nuevo, destacado, activo, detalles)
             VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`, valores);
        id = rows[0].id;
        // slug único, solo al crear: si ya hay otro con el mismo, se le agrega el id.
        // Al editar se mantiene, para no romper links, favoritos ni bolsas guardadas.
        const base = aSlug(datos.nombre) || 'producto';
        const choca = await tx.query('SELECT 1 FROM productos WHERE slug = $1 AND id <> $2', [base, id]);
        await tx.query('UPDATE productos SET slug = $1 WHERE id = $2', [choca.rowCount ? `${base}-${id}` : base, id]);
    }

    await tx.query('DELETE FROM producto_imagenes WHERE producto_id = $1', [id]);
    for (const [orden, foto] of datos.imagenes.entries()) {
        await tx.query('INSERT INTO producto_imagenes (producto_id, url, color, orden) VALUES ($1, $2, $3, $4)',
            [id, foto.url, foto.color, orden]);
    }

    await tx.query('DELETE FROM producto_colores WHERE producto_id = $1', [id]);
    for (const [orden, color] of datos.colores.entries()) {
        await tx.query('INSERT INTO producto_colores (producto_id, nombre, hex, orden) VALUES ($1, $2, $3, $4)', [id, color.nombre, color.hex, orden]);
    }

    // Una variante por color × talle. Las combinaciones que ya no existen se borran.
    await tx.query('DELETE FROM variantes WHERE producto_id = $1 AND NOT (color = ANY($2) AND talle = ANY($3))',
        [id, datos.colores.map((c) => c.nombre), datos.talles]);
    for (const color of datos.colores) {
        for (const talle of datos.talles) {
            await tx.query(
                `INSERT INTO variantes (producto_id, color, talle, stock) VALUES ($1, $2, $3, $4)
                 ON CONFLICT (producto_id, color, talle) DO UPDATE SET stock = EXCLUDED.stock`,
                [id, color.nombre, talle, datos.stock[`${color.nombre}|${talle}`] ?? 0]);
        }
    }
    return id;
}

router.post('/productos', validar(esquemaProducto), async (req, res) => {
    const id = await enTransaccion((tx) => guardarProducto(tx, null, req.body));
    res.status(201).json({ producto: await obtenerProducto({ id }, { admin: true }) });
});

router.put('/productos/:id', validar(esquemaProducto), async (req, res) => {
    const id = await enTransaccion((tx) => guardarProducto(tx, idValido(req.params.id), req.body));
    res.json({ producto: await obtenerProducto({ id }, { admin: true }) });
});

router.patch('/productos/:id/activo', validar(z.object({ activo: z.boolean() })), async (req, res) => {
    const id = idValido(req.params.id);
    const { rowCount } = await query('UPDATE productos SET activo = $2 WHERE id = $1', [id, req.body.activo]);
    if (!rowCount) throw noEncontrado('El producto');
    res.json({ producto: await obtenerProducto({ id }, { admin: true }) });
});

// ---------- Categorías ----------

// Mostrar u ocultar una categoría en el menú. :clave es el id o el slug (ej: 24 o accesorios-gorras)
router.patch('/categorias/:clave/activo', validar(z.object({ activo: z.boolean() })), async (req, res) => {
    const { clave } = req.params;
    const { rows } = await query(
        `UPDATE categorias SET activo = $2 WHERE ${/^\d+$/.test(clave) ? 'id = $1::int' : 'slug = $1'}
         RETURNING id, slug, nombre, imagen, padre_id AS "padreId", activo`,
        [clave, req.body.activo],
    );
    if (!rows[0]) throw noEncontrado('La categoría');
    res.json({ categoria: rows[0] });
});

// ---------- Pedidos ----------

// desde / hasta: AAAA-MM-DD, los dos incluidos, con el día de Argentina (como el dashboard)
const fechaDia = z.iso.date('Fecha inválida (AAAA-MM-DD)').optional();

router.get('/pedidos', validar(z.object({
    estado: z.enum(ESTADOS_PEDIDO).optional(),
    q: z.string().trim().optional(),
    desde: fechaDia,
    hasta: fechaDia,
    pagina: z.coerce.number().int().min(1).default(1),
    porPagina: z.coerce.number().int().min(1).max(100).default(20),
}).refine((f) => !f.desde || !f.hasta || f.desde <= f.hasta, {
    path: ['hasta'], message: '"Hasta" no puede ser antes de "desde"',
}), 'query'), async (req, res) => {
    const { estado, q, desde, hasta, pagina, porPagina } = req.datos;
    const condiciones = [];
    const params = [];
    if (estado) { params.push(estado); condiciones.push(`estado = $${params.length}`); }
    if (desde) { params.push(desde); condiciones.push(`${FECHA_AR} >= $${params.length}::date`); }
    if (hasta) { params.push(hasta); condiciones.push(`${FECHA_AR} <= $${params.length}::date`); }
    if (q) {
        params.push(`%${q}%`);
        condiciones.push(`(contacto_nombre ILIKE $${params.length} OR contacto_email ILIKE $${params.length} OR id::text = $${params.length + 1})`);
        params.push(q.replace('#', ''));
    }
    const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
    params.push(porPagina, (pagina - 1) * porPagina);

    const { rows } = await query(
        `SELECT id, COUNT(*) OVER()::int AS total_filas FROM pedidos ${where}
         ORDER BY creado_en DESC LIMIT $${params.length - 1} OFFSET $${params.length}`, params);
    const total = rows[0]?.total_filas ?? 0;
    const pedidos = await Promise.all(rows.map((r) => obtenerPedido(pool, r.id, { conHistorial: false })));
    res.json({ pedidos, total, pagina, paginas: Math.ceil(total / porPagina) });
});

router.get('/pedidos/:id', async (req, res) => {
    res.json(await obtenerPedido(pool, idValido(req.params.id)));
});

router.patch('/pedidos/:id/estado', validar(z.object({
    estado: z.enum(ESTADOS_PEDIDO, { message: 'Estado inválido' }),
    nota: z.string().trim().max(500).optional(),
})), async (req, res) => {
    const id = idValido(req.params.id);
    const pedido = await enTransaccion((tx) => cambiarEstado(tx, id, req.body.estado, req.body.nota));
    res.json({ pedido });
});

// Solo la dueña puede cambiar roles (ejemplo de verificarRol con un rol puntual)
router.patch('/usuarios/:id/rol', verificarRol('duena'), validar(z.object({
    rol: z.enum(['cliente', ...ROLES_ADMIN]),
})), async (req, res) => {
    const id = idValido(req.params.id);
    if (id === req.usuario.id) throw new ApiError(409, 'CAMBIO_NO_PERMITIDO', 'No podés cambiar tu propio rol');
    const { rows } = await query('UPDATE usuarios SET rol = $2 WHERE id = $1 RETURNING id, nombre, email, rol', [id, req.body.rol]);
    if (!rows[0]) throw noEncontrado('El usuario');
    res.json({ usuario: rows[0] });
});

export default router;
