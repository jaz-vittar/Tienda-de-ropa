// Arma sql/seed.sql a partir del catálogo del front (tienda-ropa/src/datos/catalogo.js y fotos.js),
// así la base tiene los mismos productos, fotos, colores y talles que ve la tienda.
// Uso: npm run db:generar   (después: npm run db:init para cargarlo en la base)
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aca = dirname(fileURLToPath(import.meta.url));
const datosFront = join(aca, '../../tienda-ropa/src/datos');

// Los archivos del front importan sin ".js" (Vite lo acepta, Node no): los copiamos a una carpeta temporal y lo agregamos
const temporal = mkdtempSync(join(tmpdir(), 'catalogo-'));
writeFileSync(join(temporal, 'fotos.js'), readFileSync(join(datosFront, 'fotos.js'), 'utf8'));
writeFileSync(join(temporal, 'catalogo.js'), readFileSync(join(datosFront, 'catalogo.js'), 'utf8').replace("from './fotos'", "from './fotos.js'"));
const { categorias, coloresHex, productos, stockDeTalle } = await import(pathToFileURL(join(temporal, 'catalogo.js')));
rmSync(temporal, { recursive: true });

const MAS_VENDIDOS = ['sweater-vito', 'vestido-lucca', 'bolso-hombro', 'pantalon-lagos', 'camisa-kitty', 'blazer-corvus', 'pollera-taipei', 'aros-brillos'];
const FILTROS = ['novedades', 'sale', 'mas-vendidos', 'mujer'];   // no son categorías de la base (mujer = toda la ropa)
const OCULTAS = ['accesorios-gorras'];   // arrancan desactivadas, igual que ocultasPorDefecto del front

const txt = (v) => (v == null ? 'NULL' : `'${String(v).replaceAll("'", "''")}'`);
const aSlug = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const filas = (lista) => lista.map((f) => `  (${f.join(', ')})`).join(',\n');

// ---------- Categorías y subcategorías ----------
const cats = [];
const idCat = {};
for (const [slug, c] of Object.entries(categorias)) {
    if (FILTROS.includes(slug)) continue;
    const imagen = productos.find((p) => p.categorias.includes(slug))?.imagen;
    cats.push({ id: cats.length + 1, slug, nombre: c.titulo, imagen, padre: null });
    idCat[slug] = cats.length;
}
for (const [padre, c] of Object.entries(categorias)) {
    if (FILTROS.includes(padre)) continue;
    for (const nombre of c.subcategorias) {
        const sub = aSlug(nombre);
        const slug = `${padre}-${sub}`;
        const imagen = productos.find((p) => p.categorias.includes(padre) && p.subcategorias.includes(sub))?.imagen;
        cats.push({ id: cats.length + 1, slug, nombre, imagen, padre: idCat[padre] });
        idCat[slug] = cats.length;
    }
}

// ---------- Productos ----------
const filasProductos = [];
const filasCategorias = [];
const filasImagenes = [];
const filasColores = [];
const filasVariantes = [];

productos.forEach((p, i) => {
    const id = i + 1;
    p.id = id;
    const descripcion = p.descripcion ?? `${p.nombre} de ${p.tela.toLowerCase()}.`;
    const detalles = JSON.stringify([
        { titulo: 'Composición', texto: p.tela },
        { titulo: 'Cuidados', texto: 'Lavar a mano con agua fría. No usar secarropas.' },
        { titulo: 'Envíos y cambios', texto: 'Envío gratis desde $250.000. Cambios dentro de los 30 días.' },
    ]);
    filasProductos.push([id, txt(p.slug), txt(p.nombre), txt(descripcion), idCat[p.categorias[0]], p.precio, p.precioOferta ?? 'NULL',
        p.nuevo ? 'true' : 'false', MAS_VENDIDOS.includes(p.slug) ? 'true' : 'false', txt(detalles)]);

    // Todas las categorías y subcategorías donde aparece (ej: Pantalón Corvus está en Sastrería y en Pantalones)
    const suyas = new Set(p.categorias);
    for (const sub of p.subcategorias) {
        const padre = p.categorias.find((c) => categorias[c].subcategorias.some((s) => aSlug(s) === sub));
        if (padre) suyas.add(`${padre}-${sub}`);
    }
    for (const slug of suyas) filasCategorias.push([id, idCat[slug]]);

    let orden = 0;
    p.colores.forEach((color, c) => {
        filasColores.push([id, txt(color), txt(coloresHex[color] ?? '#CCCCCC'), c]);
        for (const url of p.fotos[color]) filasImagenes.push([id, txt(color), txt(url), orden++]);
        for (const talle of p.talles) {
            // "Últimas unidades" en la base = 3 o menos en total: dejamos 2 en un solo talle del color principal
            const stock = p.ultimasUnidades ? (c === 0 && talle === p.talles[Math.floor(p.talles.length / 2)] ? 2 : 0) : stockDeTalle(p, talle);
            filasVariantes.push([id, txt(color), txt(talle), stock]);
        }
    });
});

// ---------- Pedidos de ejemplo (para el panel admin) ----------
const bySlug = Object.fromEntries(productos.map((p) => [p.slug, p]));
const item = (slug, talle, color = bySlug[slug].colores[0]) => {
    const p = bySlug[slug];
    return { p, color, talle, precio: p.precioOferta ?? p.precio, imagen: p.fotos[color][0] };
};
const DIR_TUC = '{"calle": "Av. Mate de Luna 1200", "ciudad": "San Miguel de Tucumán", "provincia": "Tucumán", "cp": "4000"}';
const pedidos = [
    { id: 1001, usuario: 2, nombre: 'Camila Méndez', email: 'cliente@tienda.com', tel: '3815550002', estado: 'entregado', envio: 'domicilio', dir: DIR_TUC, pago: 'tarjeta', cupon: null, hace: '12 days', items: [item('blazer-corvus', 'M')] },
    { id: 1002, usuario: 2, nombre: 'Camila Méndez', email: 'cliente@tienda.com', tel: '3815550002', estado: 'enviado', envio: 'domicilio', dir: DIR_TUC, pago: 'tarjeta', cupon: 'HIBIA10', hace: '4 days', items: [item('camisa-kitty', 'S')] },
    { id: 1003, usuario: null, nombre: 'Lucía Torres', email: 'lucia@ejemplo.com', tel: '3815550003', estado: 'en_preparacion', envio: 'retiro', dir: null, pago: 'tarjeta', cupon: null, hace: '1 day', items: [item('vestido-lucca', 'L')] },
    { id: 1004, usuario: null, nombre: 'Sofía Paz', email: 'sofia@ejemplo.com', tel: '3815550004', estado: 'pagado', envio: 'domicilio', pago: 'tarjeta', cupon: null, hace: '3 hours',
        dir: '{"calle": "San Martín 450", "ciudad": "Yerba Buena", "provincia": "Tucumán", "cp": "4107"}', items: [item('pantalon-lagos', 'L'), item('vestido-halter', 'S')] },
    { id: 1005, usuario: null, nombre: 'Martina Ruiz', email: 'martina@ejemplo.com', tel: null, estado: 'pendiente_pago', envio: 'domicilio', pago: 'transferencia', cupon: null, hace: '1 hour',
        dir: '{"calle": "Laprida 80", "ciudad": "San Miguel de Tucumán", "provincia": "Tucumán", "cp": "4000"}', items: [item('cinto-elche', 'Único')] },
];
const filasPedidos = [];
const filasItems = [];
for (const pe of pedidos) {
    const subtotal = pe.items.reduce((s, it) => s + it.precio, 0);
    const descuento = pe.cupon ? Math.round(subtotal * 0.1) : 0;
    const envio = pe.envio === 'retiro' || subtotal - descuento >= 250000 ? 0 : 6000;
    filasPedidos.push([pe.id, pe.usuario ?? 'NULL', txt(pe.nombre), txt(pe.email), txt(pe.tel), txt(pe.estado), txt(pe.envio), envio, txt(pe.dir),
        txt(pe.pago), txt(pe.pago === 'tarjeta' ? 'aprobado' : 'pendiente'), txt(pe.cupon), subtotal, descuento, subtotal - descuento + envio, `now() - interval '${pe.hace}'`]);
    for (const it of pe.items) filasItems.push([pe.id, it.p.id, txt(it.p.nombre), txt(it.color), txt(it.talle), it.precio, 1, txt(it.imagen)]);
}

const sql = `-- Datos de prueba. ARCHIVO GENERADO por scripts/generar-seed.js a partir del catálogo del front: no editar a mano.
-- Para regenerarlo: npm run db:generar · Para cargarlo en la base: npm run db:init
-- Usuarios: admin@tienda.com / admin123 (duena) · cliente@tienda.com / cliente123 (cliente)
--           sofia@hibia.com.ar / admin123 (admin) · tomas@hibia.com.ar / vendedora123 (vendedora)

INSERT INTO usuarios (id, nombre, email, password_hash, telefono, rol) VALUES
  (1, 'Lucía Ferreyra', 'admin@tienda.com',   '$2b$10$jTgJbsaXe53rGI679bUoy.J8kB7E/rrXhOUhLTN7mdAKIQrX3EWKm', '3814001200', 'duena'),
  (2, 'Camila Méndez',  'cliente@tienda.com', '$2b$10$fQ5x5bV7.hCwdMMu4nauE.WFI2bfH4upqvg2PdPldVU2AWc1e.1zy', '3815551234', 'cliente'),
  (3, 'Sofía Ríos',     'sofia@hibia.com.ar', '$2b$10$wBTPB6qH9lzDxpNopjEKYeLiyQYVYW6cK3j1s3m6Y0k6P0yTZpnTS', '3814001201', 'admin'),
  (4, 'Tomás Leal',     'tomas@hibia.com.ar', '$2b$10$W4aHQj2T9fdBiP.hYgnVg.OUS7dKFo1pVJTJVoWkGpw1CnZu2S81S', '3814001202', 'vendedora');

-- ${cats.filter((c) => !c.padre).length} categorías y ${cats.filter((c) => c.padre).length} subcategorías (slug de subcategoría: <categoría>-<sub>, ej: vestidos-midi)
INSERT INTO categorias (id, slug, nombre, imagen, padre_id, activo) VALUES
${filas(cats.map((c) => [c.id, txt(c.slug), txt(c.nombre), txt(c.imagen), c.padre ?? 'NULL', !OCULTAS.includes(c.slug)]))};

-- ${productos.length} productos
INSERT INTO productos (id, slug, nombre, descripcion, categoria_id, precio, precio_oferta, nuevo, destacado, detalles) VALUES
${filas(filasProductos)};

INSERT INTO producto_categorias (producto_id, categoria_id) VALUES
${filas(filasCategorias)};

INSERT INTO producto_colores (producto_id, nombre, hex, orden) VALUES
${filas(filasColores)};

INSERT INTO producto_imagenes (producto_id, color, url, orden) VALUES
${filas(filasImagenes)};

INSERT INTO variantes (producto_id, color, talle, stock) VALUES
${filas(filasVariantes)};

INSERT INTO cupones (codigo, tipo, valor, descripcion, minimo, limite, usos, vence, activo) VALUES
  ('HIBIA10',    'porcentaje', 10, 'Primera compra',          0,      NULL, 312, '2026-12-31', true),
  ('VERANO20',   'porcentaje', 20, 'Compras desde $ 150.000', 150000, 500,  88,  '2026-12-31', true),
  ('INVIERNO20', 'porcentaje', 20, 'Liquidación de invierno', 0,      NULL, 80,  '2026-08-31', true);

INSERT INTO banners (imagen, titulo, texto, link, orden) VALUES
  ('/img/productos/vestidos/vestido-halter/blanco-1.jpg',      'Días de sol',        'Primavera · Verano 27', '/novedades',      1),
  ('/img/productos/vestidos/mono-largo-fajin/bordo-1.jpg',     'Noches de satén',    'Edición de fiesta',     '/vestidos/fiesta', 2),
  ('/img/productos/sastreria/blazer-corvus/ladrillo-2.webp',   'Sastrería a medida', 'Oficina y ocasiones',   '/sastreria',      3);

-- 5 pedidos en distintos estados (para el panel admin)
INSERT INTO pedidos (id, usuario_id, contacto_nombre, contacto_email, contacto_telefono, estado, envio_tipo, envio_costo,
                     direccion, pago_metodo, pago_estado, cupon_codigo, subtotal, descuento, total, creado_en) VALUES
${filas(filasPedidos)};

INSERT INTO pedido_items (pedido_id, producto_id, nombre, color, talle, precio_unitario, cantidad, imagen) VALUES
${filas(filasItems)};

INSERT INTO pedido_historial (pedido_id, estado, fecha)
SELECT p.id, e.estado, p.creado_en + (e.ord - 1) * interval '2 hours'
FROM pedidos p
CROSS JOIN (VALUES ('pendiente_pago', 1), ('pagado', 2), ('en_preparacion', 3), ('enviado', 4), ('entregado', 5)) AS e(estado, ord)
WHERE e.ord <= CASE p.estado WHEN 'pendiente_pago' THEN 1 WHEN 'pagado' THEN 2 WHEN 'en_preparacion' THEN 3
                             WHEN 'enviado' THEN 4 ELSE 5 END;

INSERT INTO favoritos (usuario_id, producto_id) VALUES (2, ${bySlug['vestido-lucca'].id}), (2, ${bySlug['sweater-vito'].id});

-- Como cargamos ids a mano, avanzamos los contadores para que los próximos no choquen
SELECT setval('usuarios_id_seq',   (SELECT MAX(id) FROM usuarios));
SELECT setval('categorias_id_seq', (SELECT MAX(id) FROM categorias));
SELECT setval('productos_id_seq',  (SELECT MAX(id) FROM productos));
SELECT setval('pedidos_id_seq',    (SELECT MAX(id) FROM pedidos));
`;

writeFileSync(join(aca, '../sql/seed.sql'), sql);
console.log(`✔ sql/seed.sql: ${cats.length} categorías, ${productos.length} productos, ${filasImagenes.length} fotos, ${filasVariantes.length} variantes`);
