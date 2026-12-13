// Estados del pedido: la API manda el código ('en_preparacion') y en pantalla va el texto ('En preparación').
// Mismos códigos y cambios permitidos que en docs/contrato-api.md y backend/src/utils/constantes.js.

export const ESTADOS = {
    pendiente_pago: 'Pendiente de pago',
    pagado: 'Pagado',
    en_preparacion: 'En preparación',
    enviado: 'Enviado',
    entregado: 'Entregado',
    cancelado: 'Cancelado',
};

// En orden, para la línea de pasos (PasosEstadoPedido). Cancelado va aparte.
export const ESTADOS_PEDIDO = ['pendiente_pago', 'pagado', 'en_preparacion', 'enviado', 'entregado'];

// textoEstado('en_preparacion') → 'En preparación' (sirve directo para <EstadoBadge estado={...} />)
export const textoEstado = (codigo) => ESTADOS[codigo] ?? codigo;

// El estado al que se puede avanzar (para el botón "Pasar a ..."), o null si ya terminó
export function siguienteEstado(codigo) {
    const i = ESTADOS_PEDIDO.indexOf(codigo);
    return i >= 0 && i < ESTADOS_PEDIDO.length - 1 ? ESTADOS_PEDIDO[i + 1] : null;
}

// Se puede cancelar mientras no se haya enviado (el back devuelve el stock)
export const puedeCancelar = (codigo) => ['pendiente_pago', 'pagado', 'en_preparacion'].includes(codigo);
