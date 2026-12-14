// Mismos códigos que en docs/contrato-api.md. Si cambian acá, cambian en el contrato.

export const ROLES = ['cliente', 'vendedora', 'admin', 'duena'];
export const ROLES_ADMIN = ['vendedora', 'admin', 'duena'];

export const ESTADOS_PEDIDO = ['pendiente_pago', 'pagado', 'en_preparacion', 'enviado', 'entregado', 'cancelado'];

// A qué estados se puede pasar desde cada uno
export const CAMBIOS_PERMITIDOS = {
    pendiente_pago: ['pagado', 'cancelado'],
    pagado: ['en_preparacion', 'cancelado'],
    en_preparacion: ['enviado', 'cancelado'],
    enviado: ['entregado'],
    entregado: [],
    cancelado: [],
};

// categoria=mujer en GET /productos: toda la ropa (todo menos accesorios), igual que categoriasMujer del front
export const CATEGORIAS_MUJER = ['vestidos', 'sastreria', 'tejidos', 'camisas', 'pantalones', 'polleras'];

export const TALLES =['XS', 'S', 'M', 'L', 'XL', 'Único'];   // Único = accesorios

// Costo de cada forma de entrega (los mismos que muestra el Checkout del front)
export const COSTOS_ENVIO = { domicilio: 6000, sucursal: 3500, retiro: 0 };
export const ENVIO_GRATIS_DESDE = 250000;   // domicilio y sucursal gratis desde acá (subtotal con el descuento ya restado)
export const MEDIOS_PAGO = ['tarjeta', 'billetera', 'transferencia'];
export const PAGO_AL_INSTANTE = ['tarjeta', 'billetera'];   // pago simulado: se aprueban solos; transferencia queda pendiente
export const ULTIMAS_UNIDADES = 3;   // stock total <= 3 → "Últimas unidades"
export const STOCK_BAJO = 2;         // variante con stock <= 2 → alerta en el dashboard
