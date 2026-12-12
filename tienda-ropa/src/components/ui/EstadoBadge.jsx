import '../../styles/ui/avisos-y-badges.css';

// Cada estado tiene su color fijo (pedidos, productos, cupones, devoluciones...)
const tonos = {
    'pendiente de pago': 'alerta',
    pendiente: 'alerta',
    'stock bajo': 'alerta',
    pagado: 'exito',
    activo: 'exito',
    activa: 'exito',
    visible: 'exito',
    aprobada: 'exito',
    'en preparación': 'crema',
    'en preparacion': 'crema',
    devolución: 'crema',
    devolucion: 'crema',
    enviado: 'info',
    'listo para retirar': 'info',
    programado: 'info',
    cambio: 'info',
    entregado: 'lavanda',
    arrepentimiento: 'velvet',
    cancelado: 'neutro',
    inactivo: 'neutro',
    inactiva: 'neutro',
    vencido: 'neutro',
    oculto: 'neutro',
    rechazada: 'neutro',
    'sin stock': 'neutro',
};

// tono opcional para forzar color: exito | alerta | error | crema | info | lavanda | velvet | neutro
export default function EstadoBadge({ estado, tono, className = '' }) {
    const color = tono ?? tonos[String(estado).toLowerCase()] ?? 'neutro';
    return <span className={`badge estado estado--${color} ${className}`}>{estado}</span>;
}
