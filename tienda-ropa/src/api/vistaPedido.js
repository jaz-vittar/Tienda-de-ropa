// Pasa un pedido de la API (GET /admin/pedidos) a lo que muestran las pantallas del admin.
// La API manda códigos ('en_preparacion', 'sucursal'); en pantalla van los textos.
import { textoEstado } from './estados';

export const textoPago = { tarjeta: 'Tarjeta', billetera: 'Billetera', transferencia: 'Transferencia' };
export const textoEnvio = { domicilio: 'Domicilio', sucursal: 'Sucursal', retiro: 'Retiro en local' };

// ISO → '13/12 14:32' en la hora de la compu
export function fechaHora(iso) {
    const d = new Date(iso);
    const dos = (n) => String(n).padStart(2, '0');
    return `${dos(d.getDate())}/${dos(d.getMonth() + 1)} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
}

// ISO → '2026-12-13' en la hora de la compu (para el filtro "Desde")
export function diaLocal(iso) {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Líneas de la dirección para la tarjeta "Entrega"
function lineasDireccion(envio) {
    const d = envio.direccion;
    if (!d) return [];
    if (envio.tipo === 'retiro') return d.local ? [d.local] : [];
    return [d.calle, [d.ciudad, d.provincia].filter(Boolean).join(', '), d.cp && `CP ${d.cp}`].filter(Boolean);
}

// Historial de la API ([{ estado, nota, fecha }], el más viejo primero) → el de <Historial>, el más nuevo arriba
function historialVista(historial = []) {
    return historial.map((h, i) => {
        const base = i === 0 && h.estado === 'pendiente_pago' ? 'Pedido creado' : `Pasó a ${textoEstado(h.estado)}`;
        return { id: `h${i}`, fecha: fechaHora(h.fecha), texto: h.nota ? `${base} · ${h.nota}` : base };
    }).reverse();
}

export function vistaPedido(p) {
    return {
        id: p.id,
        numero: p.numero,
        fecha: p.fecha,
        codigoEstado: p.estado,
        estado: textoEstado(p.estado),
        cliente: { id: p.cliente.id, nombre: p.cliente.nombre, email: p.cliente.email, telefono: p.cliente.telefono },
        items: p.items.map((i, n) => ({ ...i, id: `${i.productoId}-${i.color}-${i.talle}-${n}`, precio: i.precioUnitario })),
        prendas: p.items.reduce((s, i) => s + i.cantidad, 0),
        tipoEnvio: p.envio.tipo,
        entrega: textoEnvio[p.envio.tipo] ?? p.envio.tipo,
        direccion: lineasDireccion(p.envio),
        envio: p.envio.costo,
        metodoPago: p.pago.metodo,
        pago: textoPago[p.pago.metodo] ?? p.pago.metodo,
        estadoPago: p.pago.estado,
        cupon: p.cupon,
        subtotal: p.subtotal,
        descuento: p.descuento,
        total: p.total,
        historial: p.historial ? historialVista(p.historial) : null,
    };
}
