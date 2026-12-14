// Prueba las rutas principales de la API, de punta a punta.
// Uso:  npm run probar                       → prueba la API publicada en Render
//       npm run probar -- http://localhost:3000/api   → prueba la local (con `npm run dev` corriendo)
//
// Hace una compra de prueba real y al final la cancela, así el stock vuelve a como estaba.
// El pedido cancelado queda en la lista del admin con el nombre "Prueba automática".

const BASE = (process.argv[2] ?? 'https://tienda-de-ropa-p0wr.onrender.com/api').replace(/\/$/, '');

let ok = 0;
let fallas = 0;

async function api(metodo, ruta, { body, token } = {}) {
    const res = await fetch(BASE + ruta, {
        method: metodo,
        headers: {
            ...(body ? { 'Content-Type': 'application/json' } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(90_000),   // Render gratis tarda ~50 s en despertar
    });
    const texto = await res.text();
    return { status: res.status, datos: texto ? JSON.parse(texto) : null };
}

function revisar(nombre, condicion, detalle = '') {
    if (condicion) {
        ok++;
        console.log(`  ✔ ${nombre}`);
    } else {
        fallas++;
        console.log(`  ✘ ${nombre}${detalle ? `  →  ${detalle}` : ''}`);
    }
}

const muestra = (r) => `status ${r.status}: ${JSON.stringify(r.datos)?.slice(0, 200)}`;

// Busca en el catálogo el primer producto que cumpla `condicion` (recorre todas las páginas)
async function buscarProducto(condicion) {
    for (let pagina = 1; ; pagina++) {
        const r = await api('GET', `/productos?pagina=${pagina}`);
        const encontrado = r.datos.productos.find(condicion);
        if (encontrado) return encontrado;
        if (pagina >= r.datos.paginas) return null;
    }
}

const stockDe = async (slug, clave) => (await api('GET', `/productos/${slug}`)).datos.stock[clave] ?? 0;

console.log(`\nProbando ${BASE}\n(si la API estaba dormida, el primer paso tarda hasta un minuto)\n`);

// ---------- Catálogo ----------
console.log('Catálogo');
let r = await api('GET', '/salud');
revisar('GET /salud responde ok', r.status === 200 && r.datos.ok === true, muestra(r));

r = await api('GET', '/productos');
revisar('GET /productos trae una página de productos', r.status === 200 && r.datos.productos.length > 0 && r.datos.total > 0, muestra(r));

r = await api('GET', '/productos?orden=precio_asc');
const precios = r.datos.productos.map((p) => p.precioOferta ?? p.precio);
revisar('GET /productos?orden=precio_asc viene ordenado', r.status === 200 && precios.every((p, i) => i === 0 || precios[i - 1] <= p), precios.join(', '));

const conStock = await buscarProducto((p) => !p.sinStock);
r = await api('GET', `/productos/${conStock.slug}`);
const detalle = r.datos;
revisar(`GET /productos/${conStock.slug} trae colores, talles y stock`, r.status === 200 && detalle.colores?.length > 0 && detalle.stock, muestra(r));
const [clave] = Object.entries(detalle.stock).find(([, cantidad]) => cantidad > 0);
const [color, talle] = clave.split('|');

revisar('Trae las fotos de cada color', detalle.colores.every((c) => detalle.fotos?.[c.nombre]?.length > 0), JSON.stringify(detalle.fotos)?.slice(0, 200));

r = await api('GET', '/productos?categoria=pantalones&porPagina=48');
revisar('Un producto puede estar en dos categorías (Pantalón Corvus en Pantalones)', r.status === 200 && r.datos.productos.some((p) => p.slug === 'pantalon-corvus'), muestra(r));

r = await api('GET', '/productos?categoria=vestidos-fiesta&porPagina=48');
revisar('Filtra por subcategoría (vestidos-fiesta)', r.status === 200 && r.datos.total > 0 && r.datos.productos.some((p) => p.slug === 'vestido-halter'), muestra(r));

r = await api('GET', '/productos/no-existe-este-producto');
revisar('GET /productos/(inexistente) da 404', r.status === 404, muestra(r));

r = await api('GET', '/productos?categoria=mujer&porPagina=48');
const ropa = r.datos?.productos ?? [];
revisar('categoria=mujer junta toda la ropa (vestidos y pantalones) sin accesorios',
    r.status === 200 && ropa.some((p) => p.slug === 'vestido-halter') && ropa.some((p) => p.slug === 'pantalon-corvus')
    && !ropa.some((p) => p.slug === 'cinto-elche'), muestra(r));
revisar('categoria=mujer no repite productos', new Set(ropa.map((p) => p.id)).size === ropa.length, `${ropa.length} productos`);

r = await api('GET', '/categorias');
revisar('GET /categorias trae la lista, cada una con "activo"', r.status === 200 && Array.isArray(r.datos) && r.datos.length > 0
    && r.datos.every((c) => typeof c.activo === 'boolean'), muestra(r));

r = await api('GET', '/inicio');
revisar('GET /inicio trae banners, destacados y novedades', r.status === 200 && Array.isArray(r.datos.banners) && Array.isArray(r.datos.novedades), muestra(r));

// ---------- Cupones y envío ----------
console.log('\nCupones y envío');
r = await api('POST', '/cupones/validar', { body: { codigo: 'HIBIA10', subtotal: 100000 } });
revisar('Cupón HIBIA10 descuenta 10%', r.status === 200 && r.datos.descuento === 10000, muestra(r));

r = await api('POST', '/cupones/validar', { body: { codigo: 'VERANO20', subtotal: 100000 } });
revisar('Cupón VERANO20 con menos del mínimo da 409', r.status === 409, muestra(r));

r = await api('POST', '/cupones/validar', { body: { codigo: 'INVIERNO20', subtotal: 100000 } });
revisar('Cupón vencido INVIERNO20 da 404', r.status === 404, muestra(r));

r = await api('POST', '/envios/cotizar', { body: { cp: '4000', subtotal: 100000 } });
revisar('Envío: domicilio $6.000 y sucursal $3.500 con poco monto', r.status === 200 && r.datos.domicilio === 6000 && r.datos.sucursal === 3500, muestra(r));

r = await api('POST', '/envios/cotizar', { body: { cp: '4000', subtotal: 300000 } });
revisar('Envío gratis desde $250.000', r.status === 200 && r.datos.domicilio === 0 && r.datos.sucursal === 0, muestra(r));

// ---------- Autenticación ----------
console.log('\nAutenticación');
r = await api('POST', '/auth/login', { body: { email: 'cliente@tienda.com', password: 'mal' } });
revisar('Login con contraseña mal da 401', r.status === 401, muestra(r));

r = await api('POST', '/auth/login', { body: { email: 'cliente@tienda.com', password: 'cliente123' } });
const tokenCliente = r.datos?.token;
revisar('Login de cliente devuelve token', r.status === 200 && tokenCliente && r.datos.usuario.rol === 'cliente', muestra(r));

r = await api('GET', '/auth/yo', { token: tokenCliente });
revisar('GET /auth/yo devuelve el usuario logueado', r.status === 200 && r.datos.usuario.email === 'cliente@tienda.com', muestra(r));

// DNI en Mi cuenta (al final se deja como estaba)
const yo = r.datos?.usuario ?? {};
const misDatos = { nombre: yo.nombre, telefono: yo.telefono };
r = await api('PUT', '/cuenta', { token: tokenCliente, body: { ...misDatos, dni: '30.123.456' } });
revisar('PUT /cuenta guarda el DNI (sin puntos)', r.status === 200 && r.datos.usuario.dni === '30123456', muestra(r));
r = await api('PUT', '/cuenta', { token: tokenCliente, body: misDatos });
revisar('PUT /cuenta sin dni deja el que estaba', r.status === 200 && r.datos.usuario.dni === '30123456', muestra(r));
r = await api('PUT', '/cuenta', { token: tokenCliente, body: { ...misDatos, dni: '12' } });
revisar('PUT /cuenta con DNI inválido da 400', r.status === 400 && r.datos.campos?.dni, muestra(r));
await api('PUT', '/cuenta', { token: tokenCliente, body: { ...misDatos, dni: yo.dni ?? '' } });

r = await api('POST', '/auth/registro', { body: { nombre: 'Repetido', email: 'cliente@tienda.com', password: 'cliente123' } });
revisar('Registro con email existente da 409', r.status === 409, muestra(r));

r = await api('GET', '/cuenta/pedidos');
revisar('Mi cuenta sin iniciar sesión da 401', r.status === 401, muestra(r));

r = await api('GET', '/admin/dashboard', { token: tokenCliente });
revisar('Un cliente no puede entrar al admin (403)', r.status === 403, muestra(r));

// ---------- Compra ----------
console.log('\nCompra');
const contacto = { nombre: 'Prueba automática', email: 'cliente@tienda.com' };

r = await api('POST', '/pedidos', { token: tokenCliente, body: { items: [], envio: { tipo: 'retiro' }, pago: { metodo: 'tarjeta' }, contacto } });
revisar('Pedido con la bolsa vacía da 400', r.status === 400, muestra(r));

const sinStock = await buscarProducto((p) => p.sinStock);
if (sinStock) {
    const d = (await api('GET', `/productos/${sinStock.slug}`)).datos;
    r = await api('POST', '/pedidos', {
        token: tokenCliente,
        body: { items: [{ productoId: d.id, color: d.colores[0].nombre, talle: d.talles[0], cantidad: 1 }], envio: { tipo: 'retiro' }, pago: { metodo: 'tarjeta' }, contacto },
    });
    revisar(`Comprar "${d.nombre}" (sin stock) da 409`, r.status === 409, muestra(r));
}

const stockAntes = detalle.stock[clave];
r = await api('POST', '/pedidos', {
    token: tokenCliente,
    body: {
        // `precio` lo mandamos a propósito: el back tiene que ignorarlo y usar el de la base
        items: [{ productoId: detalle.id, color, talle, cantidad: 1, precio: 1 }],
        envio: { tipo: 'retiro' },
        pago: { metodo: 'tarjeta' },
        cupon: 'HIBIA10',
        contacto,
    },
});
const pedido = r.datos?.pedido;
revisar(`Comprar 1 "${detalle.nombre}" (${color}, ${talle}) con cupón da 201`, r.status === 201 && pedido, muestra(r));

if (pedido) {
    const precio = detalle.precioOferta ?? detalle.precio;
    revisar('El precio lo pone el servidor (ignora el que manda el front)', pedido.subtotal === precio, `subtotal ${pedido.subtotal}, esperado ${precio}`);
    revisar('El total es subtotal − cupón + envío', pedido.total === pedido.subtotal - pedido.descuento + pedido.envio.costo && pedido.descuento > 0,
        `${pedido.subtotal} − ${pedido.descuento} + ${pedido.envio.costo} = ${pedido.total}`);
    revisar('Con tarjeta el pedido nace "pagado"', pedido.estado === 'pagado', pedido.estado);

    const stockDespues = await stockDe(detalle.slug, clave);
    revisar('El stock bajó 1 unidad', stockDespues === stockAntes - 1, `antes ${stockAntes}, después ${stockDespues}`);

    r = await api('GET', '/cuenta/pedidos', { token: tokenCliente });
    revisar('El pedido aparece en "Mis pedidos"', r.status === 200 && r.datos.some((p) => p.id === pedido.id), muestra(r));

    // ---------- Admin ----------
    console.log('\nAdmin');
    r = await api('POST', '/auth/login', { body: { email: 'admin@tienda.com', password: 'admin123' } });
    const tokenAdmin = r.datos?.token;
    revisar('Login de admin devuelve token', r.status === 200 && tokenAdmin, muestra(r));

    r = await api('GET', '/admin/dashboard', { token: tokenAdmin });
    revisar('GET /admin/dashboard trae las métricas', r.status === 200 && 'ventasHoy' in r.datos && Array.isArray(r.datos.ventasPorDia), muestra(r));

    r = await api('GET', '/admin/productos', { token: tokenAdmin });
    revisar('GET /admin/productos trae la lista', r.status === 200 && r.datos.productos.length > 0, muestra(r));

    // Activar / desactivar una categoría (al final queda como estaba)
    const gorras = (await api('GET', '/categorias')).datos.find((c) => c.slug === 'accesorios-gorras');
    r = await api('PATCH', '/admin/categorias/accesorios-gorras/activo', { token: tokenAdmin, body: { activo: !gorras.activo } });
    revisar('El admin activa o desactiva una categoría (por slug)', r.status === 200 && r.datos.categoria.activo === !gorras.activo, muestra(r));
    r = await api('GET', '/categorias');
    revisar('GET /categorias muestra el cambio', r.datos.find((c) => c.slug === 'accesorios-gorras')?.activo === !gorras.activo, muestra(r));
    r = await api('PATCH', `/admin/categorias/${gorras.id}/activo`, { token: tokenAdmin, body: { activo: gorras.activo } });
    revisar('También se puede por id (y vuelve como estaba)', r.status === 200 && r.datos.categoria.activo === gorras.activo, muestra(r));
    r = await api('PATCH', '/admin/categorias/no-existe/activo', { token: tokenAdmin, body: { activo: true } });
    revisar('Categoría inexistente da 404', r.status === 404, muestra(r));
    r = await api('PATCH', '/admin/categorias/accesorios-gorras/activo', { token: tokenCliente, body: { activo: true } });
    revisar('Un cliente no puede cambiar categorías (403)', r.status === 403, muestra(r));

    r = await api('GET', '/admin/pedidos', { token: tokenAdmin });
    revisar('GET /admin/pedidos trae la lista', r.status === 200 && r.datos.pedidos.length > 0, muestra(r));

    r = await api('GET', `/admin/pedidos/${pedido.id}`, { token: tokenAdmin });
    revisar('El admin ve el detalle del pedido nuevo', r.status === 200 && r.datos.id === pedido.id, muestra(r));

    r = await api('PATCH', `/admin/pedidos/${pedido.id}/estado`, { token: tokenAdmin, body: { estado: 'entregado' } });
    revisar('No deja saltar de "pagado" a "entregado" (409)', r.status === 409, muestra(r));

    r = await api('PATCH', `/admin/pedidos/${pedido.id}/estado`, { token: tokenAdmin, body: { estado: 'en_preparacion' } });
    revisar('Pasa de "pagado" a "en_preparacion"', r.status === 200 && r.datos.pedido.estado === 'en_preparacion', muestra(r));

    r = await api('PATCH', `/admin/pedidos/${pedido.id}/estado`, { token: tokenAdmin, body: { estado: 'cancelado', nota: 'Prueba automática' } });
    revisar('Cancelar el pedido', r.status === 200 && r.datos.pedido.estado === 'cancelado', muestra(r));

    const stockFinal = await stockDe(detalle.slug, clave);
    revisar('Al cancelar, el stock vuelve', stockFinal === stockAntes, `antes ${stockAntes}, ahora ${stockFinal}`);
}

console.log(`\n${fallas === 0 ? '✅' : '❌'}  ${ok} bien, ${fallas} mal\n`);
process.exit(fallas === 0 ? 0 : 1);
