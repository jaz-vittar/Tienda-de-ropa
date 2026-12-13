// Datos de ejemplo del panel de administración.
// Cuando esté la API, cada lista se reemplaza por lo que devuelva el back.
import { categorias, coloresHex, fotoDe, productos, stockDeTalle } from './catalogo';
import { aSlug, formatoPrecio } from '../utils/formato';

// Estados del pedido, en orden. "Listo para retirar" reemplaza a "Enviado" en los retiros en local.
export const estadosPedido = ['Pendiente de pago', 'Pagado', 'En preparación', 'Enviado', 'Entregado'];

// ── Productos ────────────────────────────────────────────────────

export const tallesRopa = ['XS', 'S', 'M', 'L', 'XL'];

// "Vestido midi de lino" en Vestidos -> VL001 (inicial de la categoría + de la tela/última palabra + número)
const skuBase = (producto, indice) => {
    const palabras = aSlug(producto.nombre).split('-').filter((p) => p.length > 2);
    const cat = aSlug(categorias[producto.categorias[0]]?.titulo ?? 'g');
    return `${cat[0]}${(palabras.at(-1) ?? 'x')[0]}${String(indice + 1).padStart(3, '0')}`.toUpperCase();
};

// SKU de cada variante: VL001-MAR-S
export const skuVariante = (base, color, talle) => `${base}-${aSlug(color).slice(0, 3).toUpperCase()}-${talle}`;

// Stock por color y talle: { 'Marfil|S': 2 }. El color principal usa el mismo stock que la tienda.
const armarStock = (producto) => {
    const stock = {};
    producto.colores.forEach((color, i) => {
        producto.talles.forEach((talle) => {
            const base = i === 0 ? producto : { ...producto, slug: `${producto.slug}-${color}`, stock: undefined };
            stock[`${color}|${talle}`] = stockDeTalle(base, talle);
        });
    });
    return stock;
};

const conCuidados = {
    Lino: ['100% lino', 'Lavar a mano en agua fría'],
    Velvet: ['92% poliéster, 8% elastano', 'Lavado en seco'],
    Seda: ['100% seda', 'Lavado en seco'],
    Lana: ['80% lana, 20% poliamida', 'Lavar a mano en agua fría'],
    'Lana fría': ['70% lana, 30% poliéster', 'Lavado en seco'],
    Algodón: ['100% algodón', 'Lavarropas en frío, programa delicado'],
    Cuero: ['100% cuero vacuno', 'Limpiar con paño húmedo'],
};

export const productosAdmin = productos.map((producto, i) => {
    const sku = skuBase(producto, i);
    const stock = armarStock(producto);
    const [composicion, cuidados] = conCuidados[producto.tela] ?? [`100% ${producto.tela.toLowerCase()}`, 'Ver etiqueta'];
    return {
        ...producto,
        sku,
        stock,
        stockTotal: Object.values(stock).reduce((suma, n) => suma + n, 0),
        activo: !producto.sinStock,
        categoria: producto.categorias[0],
        destacado: ['vestido-lucca', 'blazer-corvus', 'sweater-vito'].includes(producto.slug),
        descripcion: producto.descripcion ?? `${producto.nombre} confeccionado en ${producto.tela.toLowerCase()}, de calce cómodo y terminaciones a mano.`,
        composicion,
        cuidados,
        guiaTalles: producto.categorias.includes('accesorios') ? 'ninguna' : 'ropa',
    };
});

export const colorHex = (nombre) => coloresHex[nombre] ?? '#DDD';

// ── Categorías (árbol del panel) ─────────────────────────────────

const cantidadEn = (clave, sub) => productos.filter((p) => p.categorias.includes(clave) && (!sub || p.subcategorias.includes(sub))).length;

export const categoriasAdmin = [
    {
        id: 'mujer', nombre: 'Mujer', slug: 'mujer', activa: true, descripcion: 'Toda la ropa de la colección.',
        hijas: ['vestidos', 'sastreria', 'tejidos', 'camisas', 'pantalones', 'polleras'].map((clave) => ({
            id: clave, nombre: categorias[clave].titulo, slug: clave, padre: 'mujer', activa: true, cantidad: cantidadEn(clave),
            descripcion: { vestidos: 'Siluetas fluidas en lino, algodón y satén.' }[clave] ?? '',
        })),
    },
    {
        id: 'accesorios', nombre: 'Accesorios', slug: 'accesorios', activa: true, descripcion: 'Carteras, bijou, cinturones y pañuelos para completar el look.',
        hijas: categorias.accesorios.subcategorias.map((nombre) => ({
            id: aSlug(nombre), nombre, slug: aSlug(nombre), padre: 'accesorios', activa: nombre !== 'Gorras',
            cantidad: cantidadEn('accesorios', aSlug(nombre)), descripcion: '',
        })),
    },
    { id: 'sale', nombre: 'Sale', slug: 'sale', activa: true, descripcion: 'Prendas con descuento.', hijas: [] },
];
// Las de primer nivel suman lo de sus hijas
categoriasAdmin.forEach((c) => {
    c.cantidad = c.id === 'sale' ? productos.filter((p) => p.precioOferta).length : c.hijas.reduce((s, h) => s + h.cantidad, 0);
});

// ── Pedidos ──────────────────────────────────────────────────────

const item = (slug, color, talle, cantidad = 1) => {
    const p = productosAdmin.find((pr) => pr.slug === slug);
    return {
        id: `${slug}|${color}|${talle}`, slug, nombre: p.nombre, color, talle, cantidad, imagen: fotoDe(slug, color),
        precio: p.precioOferta ?? p.precio, sku: skuVariante(p.sku, color, talle),
    };
};

const casa = ['Av. Mate de Luna 2150, 5° B', 'San Miguel de Tucumán (4000)'];

const pedidosBase = [
    {
        numero: 'LU-000123', fecha: '2026-12-10T14:32', cliente: 'camila', estado: 'Pagado',
        items: [item('vestido-lucca', 'Chocolate', 'S'), item('pantalon-lagos', 'Negro', 'M')],
        envio: 6000, pago: 'Tarjeta', pagoDetalle: 'Tarjeta de crédito · 6 cuotas', idPago: '98765432',
        entrega: 'Domicilio', direccion: casa,
    },
    {
        numero: 'LU-000122', fecha: '2026-12-10T12:05', cliente: 'lucia', estado: 'Pendiente de pago',
        items: [item('camisa-perugia', 'Bordó', 'S')], envio: 0, pago: 'Transferencia', pagoDetalle: 'Transferencia bancaria',
        entrega: 'Retiro en local', direccion: ['Local Centro', '25 de Mayo 450, San Miguel de Tucumán'],
    },
    {
        numero: 'LU-000121', fecha: '2026-12-10T09:47', cliente: 'martina', estado: 'En preparación',
        items: [item('blazer-corvus', 'Esmeralda', 'M')], envio: 0, pago: 'Billetera', pagoDetalle: 'Billetera virtual', idPago: '98761120',
        entrega: 'Domicilio', direccion: ['Av. Aconquija 1850', 'Yerba Buena (4107)'],
    },
    {
        numero: 'LU-000120', fecha: '2026-12-09T18:20', cliente: 'ana', estado: 'Enviado',
        items: [item('camisa-kitty', 'Blanco', 'M')], envio: 3500, pago: 'Tarjeta', pagoDetalle: 'Tarjeta de débito', idPago: '98759981',
        entrega: 'Sucursal', direccion: ['Sucursal del correo', 'Av. Sarmiento 600, San Miguel de Tucumán'], seguimiento: 'CA123456789AR',
    },
    {
        numero: 'LU-000119', fecha: '2026-12-09T11:02', cliente: 'sol', estado: 'Listo para retirar',
        items: [item('vestido-lucca', 'Chocolate', 'M')], envio: 0, pago: 'Tarjeta', pagoDetalle: 'Tarjeta de crédito · 3 cuotas', idPago: '98755410',
        entrega: 'Retiro en local', direccion: ['Local Yerba Buena', 'Av. Aconquija 1850, Yerba Buena'],
    },
    {
        numero: 'LU-000118', fecha: '2026-12-08T16:45', cliente: 'julia', estado: 'Entregado',
        items: [item('sweater-vito', 'Gris', 'M'), item('pantalon-acre', 'Celeste', 'M'), item('aros-brillos', 'Dorado', 'Único')],
        envio: 0, pago: 'Tarjeta', pagoDetalle: 'Tarjeta de crédito · 6 cuotas', idPago: '98750077',
        entrega: 'Domicilio', direccion: ['Santiago del Estero 920, 2° A', 'San Miguel de Tucumán (4000)'],
    },
    {
        numero: 'LU-000117', fecha: '2026-12-08T10:11', cliente: 'paula', estado: 'Cancelado',
        items: [item('gorra-gatos', 'Crema', 'Único')], envio: 6000, pago: 'Transferencia', pagoDetalle: 'Transferencia bancaria',
        entrega: 'Domicilio', direccion: ['Laprida 320', 'San Miguel de Tucumán (4000)'],
    },
    {
        numero: 'LU-000116', fecha: '2026-12-07T21:30', cliente: 'flor', estado: 'Entregado',
        items: [item('vestido-asimetrico-satinado', 'Rojo', 'S'), item('aros-brillos', 'Dorado', 'Único')], envio: 6000,
        pago: 'Billetera', pagoDetalle: 'Billetera virtual', idPago: '98744302',
        entrega: 'Domicilio', direccion: ['Av. Belgrano 1500', 'San Miguel de Tucumán (4000)'],
    },
    // Anteriores (se ven sacando el filtro de fecha)
    {
        numero: 'LU-000098', fecha: '2026-11-28T17:10', cliente: 'camila', estado: 'Entregado',
        items: [item('camisa-perugia', 'Bordó', 'S')], envio: 6000, pago: 'Tarjeta', pagoDetalle: 'Tarjeta de crédito · 3 cuotas', idPago: '98610045',
        entrega: 'Domicilio', direccion: casa,
    },
    {
        numero: 'LU-000088', fecha: '2026-11-20T13:25', cliente: 'sol', estado: 'Entregado',
        items: [item('skort-dublin', 'Camel', 'M')], envio: 6000, pago: 'Tarjeta', pagoDetalle: 'Tarjeta de débito', idPago: '98577120',
        entrega: 'Domicilio', direccion: ['Muñecas 780', 'San Miguel de Tucumán (4000)'],
    },
    {
        numero: 'LU-000080', fecha: '2026-11-14T10:40', cliente: 'martina', estado: 'Entregado',
        items: [item('blazer-lagos', 'Negro', 'S')], envio: 0, pago: 'Billetera', pagoDetalle: 'Billetera virtual', idPago: '98540210',
        entrega: 'Domicilio', direccion: ['Av. Aconquija 1850', 'Yerba Buena (4107)'],
    },
    {
        numero: 'LU-000071', fecha: '2026-11-02T19:05', cliente: 'camila', estado: 'Entregado',
        items: [item('vestido-elastico', 'Marfil', 'S'), item('gorra-gatos', 'Crema', 'Único'), item('aros-brillos', 'Dorado', 'Único')],
        envio: 6000, pago: 'Tarjeta', pagoDetalle: 'Tarjeta de crédito · 6 cuotas', idPago: '98488001',
        entrega: 'Domicilio', direccion: casa,
    },
];

// ── Clientes ─────────────────────────────────────────────────────

const clientesBase = [
    { id: 'camila', nombre: 'Camila Méndez', email: 'camila@email.com', telefono: '381 555 1234', dni: '38.123.456', alta: '03/2025', compras: 6, totalGastado: 1240000, direcciones: ['Av. Mate de Luna 2150, 5° B · San Miguel de Tucumán'], newsletter: true },
    { id: 'lucia', nombre: 'Lucía Paz', email: 'lucia.paz@email.com', telefono: '381 420 8811', dni: '40.554.120', alta: '06/2025', compras: 2, totalGastado: 296000, direcciones: ['Crisóstomo Álvarez 455 · San Miguel de Tucumán'], newsletter: false },
    { id: 'martina', nombre: 'Martina Gil', email: 'martu.gil@email.com', telefono: '381 466 2090', dni: '37.802.311', alta: '01/2026', compras: 3, totalGastado: 612000, direcciones: ['Av. Aconquija 1850 · Yerba Buena'], newsletter: true },
    { id: 'ana', nombre: 'Ana Ruiz', email: 'ana.ruiz@email.com', telefono: '381 431 7720', dni: '42.115.904', alta: '09/2026', compras: 1, totalGastado: 99500, direcciones: ['San Juan 1120 · San Miguel de Tucumán'], newsletter: true },
    { id: 'sol', nombre: 'Sol Vera', email: 'sol@email.com', telefono: '381 499 1005', dni: '35.661.002', alta: '11/2024', compras: 9, totalGastado: 1890000, direcciones: ['Muñecas 780 · San Miguel de Tucumán'], newsletter: true },
    { id: 'julia', nombre: 'Julia Sosa', email: 'juli.sosa@email.com', telefono: '381 412 3344', dni: '39.020.876', alta: '07/2026', compras: 4, totalGastado: 820000, direcciones: ['Santiago del Estero 920, 2° A · San Miguel de Tucumán'], newsletter: false },
    { id: 'paula', nombre: 'Paula Díaz', email: 'pau.diaz@email.com', telefono: '381 455 6612', dni: '41.330.218', alta: '12/2026', compras: 0, totalGastado: 0, direcciones: ['Laprida 320 · San Miguel de Tucumán'], newsletter: false },
    { id: 'flor', nombre: 'Flor Ibarra', email: 'flor.ibarra@email.com', telefono: '381 470 9033', dni: '36.904.551', alta: '08/2026', compras: 2, totalGastado: 410000, direcciones: ['Av. Belgrano 1500 · San Miguel de Tucumán'], newsletter: true },
];

export const pedidosAdmin = pedidosBase.map((p) => {
    const subtotal = p.items.reduce((s, i) => s + i.precio * i.cantidad, 0);
    const cliente = clientesBase.find((c) => c.id === p.cliente);
    return {
        ...p,
        cliente,
        prendas: p.items.reduce((s, i) => s + i.cantidad, 0),
        subtotal,
        descuento: 0,
        total: subtotal + p.envio,
        nota: '',
    };
});

export const clientesAdmin = clientesBase.map((c) => ({
    ...c,
    pedidos: pedidosAdmin.filter((p) => p.cliente.id === c.id),
}));

// Historial de ejemplo según el estado del pedido (el más nuevo arriba)
export function historialDe(pedido) {
    const [dia, hora] = pedido.fecha.split('T');
    const fecha = `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;
    const mas = (min) => {
        const [h, m] = hora.split(':').map(Number);
        const total = h * 60 + m + min;
        return `${fecha} ${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    };
    const eventos = [{ id: 'creado', fecha: mas(0), texto: 'Pedido creado', autor: 'Sistema' }];
    const orden = ['Pagado', 'En preparación', 'Enviado', 'Listo para retirar', 'Entregado'];
    const llega = orden.indexOf(pedido.estado);
    if (pedido.estado !== 'Pendiente de pago' && pedido.estado !== 'Cancelado') {
        eventos.push({ id: 'pago', fecha: mas(1), texto: pedido.pago === 'Transferencia' ? 'Pago confirmado (transferencia)' : 'Pago aprobado', autor: pedido.pago === 'Transferencia' ? 'Sofía Ríos' : 'Pasarela' });
    }
    if (llega >= 1) eventos.push({ id: 'prep', fecha: mas(95), texto: 'Pasó a En preparación', autor: 'Tomás Leal' });
    if (llega >= 2) eventos.push({ id: 'envio', fecha: mas(1440), texto: pedido.entrega === 'Retiro en local' ? 'Listo para retirar' : `Enviado${pedido.seguimiento ? ` · seguimiento ${pedido.seguimiento}` : ''}`, autor: 'Tomás Leal' });
    if (llega >= 4) eventos.push({ id: 'entregado', fecha: mas(2880), texto: 'Entregado', autor: 'Sistema' });
    if (pedido.estado === 'Cancelado') eventos.push({ id: 'cancelado', fecha: mas(2880), texto: 'Cancelado: no se recibió la transferencia en 48 h', autor: 'Sistema' });
    return eventos.reverse();
}

// ── Dashboard ────────────────────────────────────────────────────

export const metricas = {
    hoy: {
        ventas: '$ 744.200', ventasVariacion: '+9% vs. ayer', pedidos: 3, pedidosVariacion: '+1 vs. ayer', ticket: '$ 248.067',
        grafico: [['9', 264], ['11', 0], ['12', 148], ['14', 332], ['16', 0], ['18', 0], ['20', 0]],
    },
    mes: {
        ventas: '$ 18,4 M', ventasVariacion: '+14% vs. noviembre', pedidos: 132, pedidosVariacion: '+18 vs. noviembre', ticket: '$ 139.400',
        grafico: [['1', 820], ['3', 640], ['5', 910], ['7', 1200], ['9', 980], ['11', 760], ['13', 1340], ['15', 1500], ['17', 1100], ['19', 1650], ['21', 1420], ['23', 1280]],
    },
    anio: {
        ventas: '$ 196 M', ventasVariacion: '+32% vs. 2025', pedidos: 1408, pedidosVariacion: '+290 vs. 2025', ticket: '$ 139.200',
        grafico: [['Ene', 12400], ['Feb', 11800], ['Mar', 14200], ['Abr', 15100], ['May', 16900], ['Jun', 15800], ['Jul', 17300], ['Ago', 16100], ['Sep', 17800], ['Oct', 19200], ['Nov', 18900], ['Dic', 18400]],
    },
};

export const masVendidosAdmin = [
    { slug: 'vestido-lucca', unidades: 42 },
    { slug: 'pantalon-lagos', unidades: 35 },
    { slug: 'camisa-perugia', unidades: 28 },
    { slug: 'bolso-tachas', unidades: 21 },
    { slug: 'aros-brillos', unidades: 19 },
];

// ── Cupones ──────────────────────────────────────────────────────

export const cuponesAdmin = [
    { id: 'HIBIA10', codigo: 'HIBIA10', tipo: 'porcentaje', valor: 10, descripcion: 'Primera compra', minimo: 0, desde: '2026-01-01', hasta: '2026-12-31', usos: 312, limite: null, activo: true },
    { id: 'VERANO20', codigo: 'VERANO20', tipo: 'porcentaje', valor: 20, descripcion: 'Compras desde $ 150.000', minimo: 150000, desde: '2026-12-01', hasta: '2026-12-31', usos: 88, limite: 500, activo: true },
    { id: 'ENVIOGRATIS', codigo: 'ENVIOGRATIS', tipo: 'envio', valor: 0, descripcion: 'Envío gratis', minimo: 100000, desde: '2026-11-15', hasta: '2026-11-30', usos: 140, limite: 200, activo: true },
    { id: 'BIENVENIDA', codigo: 'BIENVENIDA', tipo: 'monto', valor: 15000, descripcion: 'Monto fijo', minimo: 80000, desde: '2027-01-01', hasta: '2027-03-31', usos: 0, limite: 100, activo: true },
];

// Lo que descuenta, en grande: 10% · $ 15.000 · Envío
export const valorCupon = (c) => (c.tipo === 'porcentaje' ? `${c.valor}%` : c.tipo === 'monto' ? formatoPrecio(c.valor) : 'Envío');

// Activo | Programado | Vencido | Inactivo, según la fecha de hoy ('2026-12-12')
export const estadoCupon = (c, hoy) => {
    if (!c.activo) return 'Inactivo';
    if (hoy > c.hasta) return 'Vencido';
    if (hoy < c.desde) return 'Programado';
    return 'Activo';
};

// ── Devoluciones ─────────────────────────────────────────────────

export const devolucionesAdmin = [
    { id: 'DEV-0031', tipo: 'Cambio', estado: 'Pendiente', cliente: 'Camila Méndez', pedido: 'LU-000098', motivo: 'Talle chico, quiere M', producto: 'camisa-perugia' },
    { id: 'ARR-0457', tipo: 'Arrepentimiento', estado: 'Pendiente', cliente: 'Camila Méndez', pedido: 'LU-000123', motivo: 'Sin motivo', producto: 'vestido-lucca' },
    { id: 'DEV-0030', tipo: 'Devolución', estado: 'Aprobada', cliente: 'Sol Vera', pedido: 'LU-000088', motivo: 'No le gustó la tela', producto: 'skort-dublin' },
    { id: 'DEV-0029', tipo: 'Cambio', estado: 'Rechazada', cliente: 'Martina Gil', pedido: 'LU-000080', motivo: 'Otro color', producto: 'blazer-lagos' },
];

// ── Contenido del inicio ─────────────────────────────────────────

export const anunciosAdmin = [
    { id: 'a1', texto: '3 y 6 cuotas sin interés' },
    { id: 'a2', texto: 'Envío gratis desde $ 250.000' },
    { id: 'a3', texto: 'Cambios hasta 30 días' },
    { id: 'a4', texto: 'Retiro gratis en local' },
];

export const bannersAdmin = [
    { id: 'b1', titulo: 'Días de sol', boton: 'Ver colección', link: '/novedades', desde: '2026-12-01', hasta: '2027-01-31', visible: true, imagen: '/img/productos/vestidos/vestido-halter/blanco-1.jpg' },
    { id: 'b2', titulo: 'Noches de satén', boton: 'Descubrir', link: '/vestidos/fiesta', desde: '2026-12-10', hasta: '2026-12-31', visible: true, imagen: '/img/productos/vestidos/mono-largo-fajin/bordo-1.jpg' },
    { id: 'b3', titulo: 'Sastrería', boton: 'Ver', link: '/sastreria', desde: '2027-01-05', hasta: '2027-02-28', visible: true, imagen: '/img/productos/sastreria/blazer-corvus/esmeralda-1.jpg' },
];

// ── Configuración ────────────────────────────────────────────────

export const configuracionInicial = {
    envioGratisDesde: 250000,
    stockMinimo: 3,
    zonas: [
        { id: 'z1', nombre: 'Gran San Miguel de Tucumán', domicilio: 4500, sucursal: 3000, plazo: '2 a 3 días' },
        { id: 'z2', nombre: 'Resto de Tucumán', domicilio: 6000, sucursal: 3500, plazo: '3 a 5 días' },
        { id: 'z3', nombre: 'Resto del país', domicilio: 8500, sucursal: 4500, plazo: '4 a 7 días' },
    ],
    locales: [
        { id: 'centro', nombre: 'Centro', direccion: '25 de Mayo 450', horario: '10 a 20 h', activo: true },
        { id: 'yerba-buena', nombre: 'Yerba Buena', direccion: 'Av. Aconquija 1850', horario: '10 a 20 h', activo: true },
        { id: 'barrio-norte', nombre: 'Barrio Norte', direccion: 'Santiago del Estero 920', horario: '10 a 20:30 h', activo: false },
    ],
    pagos: {
        tarjeta: true, cuotas3: true, cuotas6: true, billetera: true, transferencia: true,
        cbu: '0070999030004123456789', alias: 'HIBIA.TIENDA.ROPA', titular: 'Hibia Indumentaria SRL', reservaHoras: 48,
    },
    tienda: {
        nombre: 'Hibia', razonSocial: 'Hibia Indumentaria SRL', cuit: '30-12345678-9', domicilio: '25 de Mayo 450, San Miguel de Tucumán',
        email: 'hola@hibia.com.ar', telefono: '381 421 2290', instagram: '@hibia.tucuman', whatsapp: '381 421 2290',
    },
    emails: {
        remitente: 'Hibia <hola@hibia.com.ar>',
        avisos: { confirmacion: true, pago: true, enviado: true, retiro: true, carrito: false },
    },
};

// ── Usuarios ─────────────────────────────────────────────────────

// rol: código del contrato ('duena' | 'admin' | 'vendedora'); el texto sale de nombresRoles (datos/usuarios.js)
export const usuariosAdmin = [
    { id: 'u0', nombre: 'Lucía Ferreyra', email: 'admin@tienda.com', rol: 'duena', ultimoIngreso: 'Hoy 08:30', activo: true },
    { id: 'u1', nombre: 'Sofía Ríos', email: 'sofia@hibia.com.ar', rol: 'admin', ultimoIngreso: 'Hoy 09:12', activo: true },
    { id: 'u2', nombre: 'Tomás Leal', email: 'tomas@hibia.com.ar', rol: 'vendedora', ultimoIngreso: 'Ayer 18:40', activo: true },
    { id: 'u3', nombre: 'Valen Costa', email: 'valen@hibia.com.ar', rol: 'vendedora', ultimoIngreso: '02/12', activo: true },
    { id: 'u4', nombre: 'Iara Paz', email: 'iara@hibia.com.ar', rol: 'vendedora', ultimoIngreso: '15/10', activo: false },
];

// Coincide con lo que se puede abrir en el panel (utils/permisos.js)
export const permisosRoles = [
    { texto: 'Ver dashboard', roles: { Dueña: true, Admin: true, Vendedora: true } },
    { texto: 'Ver y cambiar estado de pedidos', roles: { Dueña: true, Admin: true, Vendedora: true } },
    { texto: 'Editar stock', roles: { Dueña: true, Admin: true, Vendedora: true } },
    { texto: 'Crear, editar y dar de baja productos', roles: { Dueña: true, Admin: true, Vendedora: false } },
    { texto: 'Categorías, cupones y contenido', roles: { Dueña: true, Admin: true, Vendedora: false } },
    { texto: 'Clientes', roles: { Dueña: true, Admin: true, Vendedora: false } },
    { texto: 'Configuración', roles: { Dueña: true, Admin: true, Vendedora: false } },
    { texto: 'Usuarios y roles', roles: { Dueña: true, Admin: false, Vendedora: false } },
];

// ── Utilidades del panel ─────────────────────────────────────────

// '2026-12-10T14:32' -> '10/12 14:32'
export const fechaCorta = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)} ${iso.slice(11, 16)}`;
// '2026-12-01' -> '01/12'
export const diaMes = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
// Hoy, para comparar vigencias (formato '2026-12-12')
export const hoyIso = () => new Date().toISOString().slice(0, 10);

// Mueve un elemento de una lista (para ordenar arrastrando)
export function mover(lista, desde, hasta) {
    const copia = [...lista];
    const [elemento] = copia.splice(desde, 1);
    copia.splice(hasta, 0, elemento);
    return copia;
}

// Descarga un CSV armado en el navegador (exportar pedidos, suscriptas...)
export function descargarCsv(nombreArchivo, filas) {
    const texto = filas.map((fila) => fila.map((celda) => `"${String(celda ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
    // El BOM al principio hace que Excel lea bien las tildes
    const bom = String.fromCharCode(0xfeff);
    const url = URL.createObjectURL(new Blob([bom + texto], { type: 'text/csv;charset=utf-8' }));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombreArchivo;
    enlace.click();
    URL.revokeObjectURL(url);
}
