import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import { validar } from '../middlewares/validar.js';
import { formatoListado, listarProductos, obtenerProducto } from '../servicios/productos.js';

const router = Router();

// "S,M" → ['S', 'M']
const lista = z.string().optional().transform((s) => (s ? s.split(',').map((x) => x.trim()).filter(Boolean) : undefined));

export const filtrosProductos = z.object({
    categoria: z.string().optional(),
    talle: lista,
    color: lista,
    precioMin: z.coerce.number().int().nonnegative().optional(),
    precioMax: z.coerce.number().int().nonnegative().optional(),
    q: z.string().trim().optional(),
    orden: z.enum(['nuevos', 'precio_asc', 'precio_desc']).optional(),
    pagina: z.coerce.number().int().min(1).default(1),
    porPagina: z.coerce.number().int().min(1).max(48).default(12),
});

router.get('/productos', validar(filtrosProductos, 'query'), async (req, res) => {
    res.json(await listarProductos(req.datos));
});

router.get('/productos/:slug', async (req, res) => {
    res.json(await obtenerProducto({ slug: req.params.slug }));
});

router.get('/categorias', async (_req, res) => {
    // Todas, con "activo": el menú muestra solo las activas y el admin las ve todas
    const { rows } = await query('SELECT id, slug, nombre, imagen, padre_id AS "padreId", activo FROM categorias ORDER BY id');
    res.json(rows);
});

router.get('/inicio', async (_req, res) => {
    const columnas = `p.id, p.slug, p.nombre, p.precio, p.precio_oferta, p.nuevo,
        (SELECT url FROM producto_imagenes i WHERE i.producto_id = p.id ORDER BY orden LIMIT 1) AS imagen,
        COALESCE((SELECT SUM(stock) FROM variantes v WHERE v.producto_id = p.id), 0)::int AS stock_total`;
    const [banners, destacados, novedades] = await Promise.all([
        query('SELECT imagen, titulo, texto, link FROM banners WHERE activo ORDER BY orden'),
        query(`SELECT ${columnas} FROM productos p WHERE p.activo AND p.destacado ORDER BY p.id LIMIT 8`),
        query(`SELECT ${columnas} FROM productos p WHERE p.activo AND p.nuevo ORDER BY p.creado_en DESC, p.id DESC LIMIT 8`),
    ]);
    res.json({
        banners: banners.rows,
        destacados: destacados.rows.map((f) => formatoListado(f)),
        novedades: novedades.rows.map((f) => formatoListado(f)),
    });
});

export default router;
