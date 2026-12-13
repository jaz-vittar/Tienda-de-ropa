import { ApiError, noEncontrado } from '../utils/errores.js';
import { CAMBIOS_PERMITIDOS, COSTOS_ENVIO, ENVIO_GRATIS_DESDE, PAGO_AL_INSTANTE } from '../utils/constantes.js';

// monto = subtotal menos el descuento del cupón
export const costoEnvio = (tipo, monto) => (monto >= ENVIO_GRATIS_DESDE ? 0 : COSTOS_ENVIO[tipo]);

// Valida un cupón y calcula el descuento. db puede ser el pool o un cliente de transacción.
// bloquear = true dentro de una compra, para que dos pedidos no usen el último cupón a la vez.
export async function calcularCupon(db, codigo, subtotal, { bloquear = false } = {}) {
    const { rows } = await db.query(
        `SELECT codigo, tipo, valor, minimo, limite, usos, activo, (vence IS NULL OR vence >= CURRENT_DATE) AS vigente
         FROM cupones WHERE UPPER(codigo) = UPPER($1) ${bloquear ? 'FOR UPDATE' : ''}`,
        [codigo],
    );
    const cupon = rows[0];
    if (!cupon || !cupon.activo || !cupon.vigente || (cupon.limite != null && cupon.usos >= cupon.limite)) {
        throw new ApiError(404, 'CUPON_INVALIDO', 'El cupón no existe o ya venció');
    }
    if (subtotal < cupon.minimo) {
        throw new ApiError(409, 'CUPON_MINIMO', `El cupón es para compras desde $${cupon.minimo.toLocaleString('es-AR')}`);
    }
    const descuento = cupon.tipo === 'porcentaje'
        ? Math.round((subtotal * cupon.valor) / 100)
        : Math.min(cupon.valor, subtotal);
    return { codigo: cupon.codigo, tipo: cupon.tipo, valor: cupon.valor, descuento };
}

// Arma el pedido completo con la forma del contrato
export async function obtenerPedido(db, id, { conHistorial = true } = {}) {
    const { rows } = await db.query('SELECT * FROM pedidos WHERE id = $1', [id]);
    const p = rows[0];
    if (!p) throw noEncontrado('El pedido');

    const [items, historial] = await Promise.all([
        db.query(
            `SELECT producto_id, nombre, color, talle, precio_unitario, cantidad, imagen
             FROM pedido_items WHERE pedido_id = $1 ORDER BY id`, [id]),
        conHistorial
            ? db.query('SELECT estado, nota, fecha FROM pedido_historial WHERE pedido_id = $1 ORDER BY fecha, id', [id])
            : { rows: null },
    ]);

    return {
        id: p.id,
        numero: String(p.id),
        fecha: p.creado_en,
        estado: p.estado,
        usuarioId: p.usuario_id,
        cliente: { id: p.usuario_id, nombre: p.contacto_nombre, email: p.contacto_email, telefono: p.contacto_telefono },
        items: items.rows.map((i) => ({
            productoId: i.producto_id,
            nombre: i.nombre,
            color: i.color,
            talle: i.talle,
            precioUnitario: i.precio_unitario,
            cantidad: i.cantidad,
            imagen: i.imagen,
        })),
        envio: { tipo: p.envio_tipo, costo: p.envio_costo, direccion: p.direccion },
        pago: { metodo: p.pago_metodo, estado: p.pago_estado },
        cupon: p.cupon_codigo,
        subtotal: p.subtotal,
        descuento: p.descuento,
        total: p.total,
        ...(conHistorial && { historial: historial.rows }),
    };
}

// Crea un pedido. Corre DENTRO de una transacción (tx): si falta stock de un ítem, no se guarda nada.
// El total lo calcula el servidor con los precios de la base, nunca con los que manda el front.
export async function crearPedido(tx, { usuarioId, items, envio, pago, cupon, contacto }) {
    // Si el mismo producto/color/talle viene dos veces, se suman
    const agrupados = new Map();
    for (const item of items) {
        const clave = `${item.productoId}|${item.color}|${item.talle}`;
        const previo = agrupados.get(clave);
        agrupados.set(clave, { ...item, cantidad: (previo?.cantidad ?? 0) + item.cantidad });
    }

    const lineas = [];
    for (const item of agrupados.values()) {
        // FOR UPDATE bloquea la variante hasta terminar: dos compras a la vez no venden la misma unidad
        const { rows } = await tx.query(
            `SELECT v.id AS variante_id, v.stock, p.nombre, p.activo, COALESCE(p.precio_oferta, p.precio) AS precio,
                    (SELECT url FROM producto_imagenes i WHERE i.producto_id = p.id ORDER BY orden LIMIT 1) AS imagen
             FROM variantes v JOIN productos p ON p.id = v.producto_id
             WHERE v.producto_id = $1 AND v.color = $2 AND v.talle = $3
             FOR UPDATE OF v`,
            [item.productoId, item.color, item.talle],
        );
        const fila = rows[0];
        if (!fila || !fila.activo) {
            throw new ApiError(404, 'PRODUCTO_NO_DISPONIBLE', `Un producto de tu bolsa ya no está disponible (${item.color}, ${item.talle})`);
        }
        if (fila.stock < item.cantidad) {
            const quedan = fila.stock === 0 ? 'No queda stock' : `Queda${fila.stock === 1 ? '' : 'n'} ${fila.stock} unidad${fila.stock === 1 ? '' : 'es'}`;
            throw new ApiError(409, 'STOCK_INSUFICIENTE', `${quedan} de ${fila.nombre} (${item.color}, ${item.talle})`);
        }
        lineas.push({ ...item, ...fila });
    }

    const subtotal = lineas.reduce((suma, l) => suma + l.precio * l.cantidad, 0);
    const datosCupon = cupon ? await calcularCupon(tx, cupon, subtotal, { bloquear: true }) : null;
    const descuento = datosCupon?.descuento ?? 0;
    const envioCosto = costoEnvio(envio.tipo, subtotal - descuento);
    const total = subtotal - descuento + envioCosto;

    // Pago SIMULADO: tarjeta y billetera se aprueban al instante, transferencia queda pendiente
    const aprobado = PAGO_AL_INSTANTE.includes(pago.metodo);

    const { rows: [pedido] } = await tx.query(
        `INSERT INTO pedidos (usuario_id, contacto_nombre, contacto_email, contacto_telefono, estado, envio_tipo, envio_costo,
                              direccion, pago_metodo, pago_estado, cupon_codigo, subtotal, descuento, total)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING id`,
        [usuarioId ?? null, contacto.nombre, contacto.email, contacto.telefono ?? null,
            aprobado ? 'pagado' : 'pendiente_pago', envio.tipo, envioCosto,
            envio.tipo === 'retiro' ? (envio.local ? { local: envio.local } : null) : envio.direccion,
            pago.metodo, aprobado ? 'aprobado' : 'pendiente', datosCupon?.codigo ?? null, subtotal, descuento, total],
    );

    for (const l of lineas) {
        await tx.query(
            `INSERT INTO pedido_items (pedido_id, producto_id, nombre, color, talle, precio_unitario, cantidad, imagen)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [pedido.id, l.productoId, l.nombre, l.color, l.talle, l.precio, l.cantidad, l.imagen],
        );
        await tx.query('UPDATE variantes SET stock = stock - $1 WHERE id = $2', [l.cantidad, l.variante_id]);
    }

    await tx.query('INSERT INTO pedido_historial (pedido_id, estado) VALUES ($1, $2)', [pedido.id, 'pendiente_pago']);
    if (aprobado) {
        await tx.query("INSERT INTO pedido_historial (pedido_id, estado, nota) VALUES ($1, 'pagado', 'Pago simulado aprobado')", [pedido.id]);
    }
    if (datosCupon) await tx.query('UPDATE cupones SET usos = usos + 1 WHERE codigo = $1', [datosCupon.codigo]);

    return obtenerPedido(tx, pedido.id);
}

// Cambio de estado desde el admin. Si se cancela, el stock vuelve.
export async function cambiarEstado(tx, id, nuevo, nota) {
    const { rows } = await tx.query('SELECT estado FROM pedidos WHERE id = $1 FOR UPDATE', [id]);
    if (!rows[0]) throw noEncontrado('El pedido');
    const actual = rows[0].estado;

    if (!CAMBIOS_PERMITIDOS[actual].includes(nuevo)) {
        throw new ApiError(409, 'CAMBIO_NO_PERMITIDO', `Un pedido "${actual}" no puede pasar a "${nuevo}"`);
    }

    if (nuevo === 'cancelado') {
        await tx.query(
            `UPDATE variantes v SET stock = v.stock + i.cantidad
             FROM pedido_items i
             WHERE i.pedido_id = $1 AND v.producto_id = i.producto_id AND v.color = i.color AND v.talle = i.talle`,
            [id],
        );
    }

    await tx.query(
        `UPDATE pedidos SET estado = $2, pago_estado = CASE WHEN $2 = 'pagado' THEN 'aprobado' ELSE pago_estado END WHERE id = $1`,
        [id, nuevo],
    );
    await tx.query('INSERT INTO pedido_historial (pedido_id, estado, nota) VALUES ($1, $2, $3)', [id, nuevo, nota ?? null]);
    return obtenerPedido(tx, id);
}
