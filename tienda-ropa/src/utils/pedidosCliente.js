// Pedido de la API (GET /cuenta/pedidos) -> lo que muestran "Mis pedidos" y "Detalle de pedido"
import { ESTADOS_PEDIDO, textoEstado } from '../api';

const medios = { tarjeta: 'tarjeta', billetera: 'billetera virtual', transferencia: 'transferencia' };
const entregas = { domicilio: 'Envío a domicilio', sucursal: 'Envío a sucursal', retiro: 'Retiro en local' };

// '2026-12-01T02:21:42Z' -> '01/12/2026'  ·  conHora: '01/12 · 23:21'
const fecha = (iso, conHora = false) => {
    const d = new Date(iso);
    if (!conHora) return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const dia = d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
    return `${dia} · ${d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`;
};

function textoPago({ metodo, estado }) {
    const medio = medios[metodo] ?? metodo;
    if (estado === 'aprobado') return `Pagado con ${medio}`;
    if (estado === 'pendiente') return `Pago con ${medio} pendiente`;
    return `Pago con ${medio}: ${estado}`;
}

// Los pasos del seguimiento. historial (solo viene en el detalle): [{ estado, fecha }]
function armarSeguimiento(pedido) {
    const cuando = (estado) => {
        const paso = pedido.historial?.find((h) => h.estado === estado);
        return paso ? fecha(paso.fecha, true) : undefined;
    };
    const textoPaso = (estado) => (estado === 'pendiente_pago' ? 'Pedido recibido' : textoEstado(estado));

    if (pedido.estado === 'cancelado') {
        const hechos = ESTADOS_PEDIDO.filter((e) => pedido.historial?.some((h) => h.estado === e));
        const antes = hechos.length ? hechos : ['pendiente_pago'];
        return [
            ...antes.map((e) => ({ texto: textoPaso(e), detalle: cuando(e) ?? (e === 'pendiente_pago' ? fecha(pedido.fecha, true) : undefined), hecho: true })),
            { texto: 'Cancelado', detalle: cuando('cancelado'), hecho: true },
        ];
    }

    const actual = ESTADOS_PEDIDO.indexOf(pedido.estado);
    return ESTADOS_PEDIDO.map((e, i) => ({
        texto: textoPaso(e),
        detalle: cuando(e) ?? (i === 0 ? fecha(pedido.fecha, true) : undefined),
        hecho: i <= actual,
    }));
}

export function adaptarPedido(pedido) {
    const { envio } = pedido;
    const dir = envio.direccion;
    return {
        id: pedido.id,
        numero: String(pedido.numero),
        fecha: fecha(pedido.fecha),
        estado: textoEstado(pedido.estado),
        productos: pedido.items.map((item, i) => ({
            id: i,
            nombre: item.nombre,
            color: item.color,
            talle: item.talle,
            cantidad: item.cantidad,
            precio: item.precioUnitario,
            imagen: item.imagen,
        })),
        envio: { texto: entregas[envio.tipo] ?? 'Envío', costo: envio.costo },
        entrega: dir
            ? [dir.calle, `${dir.ciudad}, ${dir.provincia} (${dir.cp})`]
            : [entregas[envio.tipo] ?? 'Retiro en local', envio.local ?? 'Te avisamos por email cuando esté listo'],
        pago: textoPago(pedido.pago),
        cupon: pedido.cupon,
        subtotal: pedido.subtotal,
        descuento: pedido.descuento,
        total: pedido.total,
        seguimiento: armarSeguimiento(pedido),
    };
}
