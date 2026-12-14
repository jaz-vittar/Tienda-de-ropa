import { query } from '../db.js';
import { noEncontrado } from '../utils/errores.js';
import { CATEGORIAS_MUJER, TALLES, ULTIMAS_UNIDADES } from '../utils/constantes.js';

// Columnas comunes a listado y detalle. stock_total e imagen salen de subconsultas.
const COLUMNAS = `
    p.id, p.slug, p.nombre, p.precio, p.precio_oferta, p.nuevo, p.activo, p.creado_en,
    c.id AS categoria_id, c.slug AS categoria_slug, c.nombre AS categoria_nombre,
    (SELECT url FROM producto_imagenes i WHERE i.producto_id = p.id ORDER BY orden LIMIT 1) AS imagen,
    COALESCE((SELECT SUM(stock) FROM variantes v WHERE v.producto_id = p.id), 0)::int AS stock_total`;

// Fila de la base → producto como lo usa TarjetaProducto (ver contrato)
export function formatoListado(fila, { admin = false } = {}) {
    const producto = {
        id: fila.id,
        slug: fila.slug,
        nombre: fila.nombre,
        precio: fila.precio,
        precioOferta: fila.precio_oferta,
        imagen: fila.imagen,
        nuevo: fila.nuevo,
        ultimasUnidades: fila.stock_total > 0 && fila.stock_total <= ULTIMAS_UNIDADES,
        sinStock: fila.stock_total === 0,
    };
    if (admin) {
        producto.activo = fila.activo;
        producto.stockTotal = fila.stock_total;
        producto.categoria = fila.categoria_id ? { id: fila.categoria_id, slug: fila.categoria_slug, nombre: fila.categoria_nombre } : null;
    }
    return producto;
}

const ORDENES = {
    nuevos: 'p.nuevo DESC, p.creado_en DESC, p.id DESC',
    precio_asc: 'COALESCE(p.precio_oferta, p.precio) ASC, p.id',
    precio_desc: 'COALESCE(p.precio_oferta, p.precio) DESC, p.id',
};

// Listado con filtros, orden y paginación. Lo usan la tienda (soloActivos) y el admin.
export async function listarProductos(filtros, { admin = false } = {}) {
    const { categoria, talle, color, precioMin, precioMax, q, orden = 'nuevos', pagina = 1, porPagina = 12, activo } = filtros;
    const condiciones = [];
    const params = [];
    const param = (valor) => { params.push(valor); return `$${params.length}`; };

    if (!admin) condiciones.push('p.activo');
    else if (activo !== undefined) condiciones.push(`p.activo = ${param(activo)}`);

    // "novedades" y "sale" no son categorías de la base: son filtros
    if (categoria === 'novedades') condiciones.push('p.nuevo');
    else if (categoria === 'sale') condiciones.push('p.precio_oferta IS NOT NULL');
    else if (categoria === 'mas-vendidos') condiciones.push('p.destacado');
    else if (categoria) {
        // su categoría principal (o una subcategoría de ella) o cualquiera de las extra de producto_categorias.
        // "mujer" = todas las categorías de ropa juntas (sin repetir productos)
        const cats = param(categoria === 'mujer' ? CATEGORIAS_MUJER : [categoria]);
        condiciones.push(`(c.slug = ANY(${cats}) OR c.padre_id IN (SELECT id FROM categorias WHERE slug = ANY(${cats}))
            OR EXISTS (SELECT 1 FROM producto_categorias pc JOIN categorias c2 ON c2.id = pc.categoria_id
                       WHERE pc.producto_id = p.id AND c2.slug = ANY(${cats})))`);
    }

    // talle y color en la MISMA variante y con stock (que "S + Negro" exista de verdad)
    if (talle?.length || color?.length) {
        const sub = ['v.producto_id = p.id', 'v.stock > 0'];
        if (talle?.length) sub.push(`v.talle = ANY(${param(talle)})`);
        if (color?.length) sub.push(`v.color = ANY(${param(color)})`);
        condiciones.push(`EXISTS (SELECT 1 FROM variantes v WHERE ${sub.join(' AND ')})`);
    }

    if (precioMin != null) condiciones.push(`COALESCE(p.precio_oferta, p.precio) >= ${param(precioMin)}`);
    if (precioMax != null) condiciones.push(`COALESCE(p.precio_oferta, p.precio) <= ${param(precioMax)}`);
    if (q) condiciones.push(`p.nombre ILIKE ${param(`%${q}%`)}`);

    const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
    const { rows } = await query(
        `SELECT ${COLUMNAS}, COUNT(*) OVER()::int AS total_filas
         FROM productos p LEFT JOIN categorias c ON c.id = p.categoria_id
         ${where}
         ORDER BY ${ORDENES[orden] ?? ORDENES.nuevos}
         LIMIT ${param(porPagina)} OFFSET ${param((pagina - 1) * porPagina)}`,
        params,
    );

    const total = rows[0]?.total_filas ?? 0;
    return {
        productos: rows.map((fila) => formatoListado(fila, { admin })),
        total,
        pagina,
        paginas: Math.ceil(total / porPagina),
    };
}

const ordenTalle = (a, b) => TALLES.indexOf(a) - TALLES.indexOf(b);

// Detalle por slug (tienda) o por id (admin)
export async function obtenerProducto({ slug, id }, { admin = false } = {}) {
    const { rows } = await query(
        `SELECT ${COLUMNAS}, p.descripcion, p.detalles, p.destacado
         FROM productos p LEFT JOIN categorias c ON c.id = p.categoria_id
         WHERE ${slug ? 'p.slug = $1' : 'p.id = $1'} ${admin ? '' : 'AND p.activo'}`,
        [slug ?? id],
    );
    const fila = rows[0];
    if (!fila) throw noEncontrado('El producto');

    const [imagenes, colores, variantes, relacionados] = await Promise.all([
        query('SELECT url, color FROM producto_imagenes WHERE producto_id = $1 ORDER BY orden', [fila.id]),
        query('SELECT nombre, hex FROM producto_colores WHERE producto_id = $1 ORDER BY orden', [fila.id]),
        query('SELECT color, talle, stock FROM variantes WHERE producto_id = $1', [fila.id]),
        query(
            `SELECT ${COLUMNAS} FROM productos p LEFT JOIN categorias c ON c.id = p.categoria_id
             WHERE p.activo AND p.categoria_id = $1 AND p.id <> $2 ORDER BY random() LIMIT 4`,
            [fila.categoria_id, fila.id],
        ),
    ]);

    const stock = {};
    for (const v of variantes.rows) stock[`${v.color}|${v.talle}`] = v.stock;

    // fotos: { Color: [urls] }. Las fotos sin color van en todos. imagenes = las del color principal.
    const fotos = {};
    for (const c of colores.rows) {
        fotos[c.nombre] = imagenes.rows.filter((i) => i.color === c.nombre || i.color == null).map((i) => i.url);
    }
    const principal = colores.rows[0]?.nombre;
    const imagenesPrincipal = principal && fotos[principal].length ? fotos[principal] : imagenes.rows.map((i) => i.url);

    return {
        ...formatoListado(fila, { admin }),
        descripcion: fila.descripcion,
        categoria: fila.categoria_id ? { id: fila.categoria_id, slug: fila.categoria_slug, nombre: fila.categoria_nombre } : null,
        imagenes: imagenesPrincipal,
        fotos,
        colores: colores.rows,
        talles: [...new Set(variantes.rows.map((v) => v.talle))].sort(ordenTalle),
        stock,
        detalles: fila.detalles,
        relacionados: relacionados.rows.map((r) => formatoListado(r)),
        ...(admin && { destacado: fila.destacado }),
    };
}
