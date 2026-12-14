import { Router } from 'express';
import { z } from 'zod';
import { enTransaccion, pool } from '../db.js';
import { tokenOpcional } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { calcularCupon, costoEnvio, crearPedido } from '../servicios/pedidos.js';
import { MEDIOS_PAGO, TALLES } from '../utils/constantes.js';

const router = Router();

const pesos = z.number().int().nonnegative();

router.post('/cupones/validar', validar(z.object({
    codigo: z.string().trim().min(1, 'Ingresá un código'),
    subtotal: pesos,
})), async (req, res) => {
    res.json(await calcularCupon(pool, req.body.codigo, req.body.subtotal));
});

router.post('/envios/cotizar', validar(z.object({
    cp: z.string().trim().min(4, 'Código postal inválido'),
    subtotal: pesos,
})), (req, res) => {
    // PENDIENTE: cotizar con un correo real según el CP. Por ahora es precio fijo.
    const { subtotal } = req.body;
    res.json({ domicilio: costoEnvio('domicilio', subtotal), sucursal: costoEnvio('sucursal', subtotal), retiro: 0 });
});

const direccion = z.object({
    calle: z.string().trim().min(3, 'Ingresá calle y número'),
    ciudad: z.string().trim().min(2, 'Ingresá la ciudad'),
    provincia: z.string().trim().min(2, 'Ingresá la provincia'),
    cp: z.string().trim().min(4, 'Código postal inválido'),
});

const esquemaPedido = z.object({
    items: z.array(z.object({
        productoId: z.number().int().positive(),
        color: z.string().min(1),
        talle: z.enum(TALLES),
        cantidad: z.number().int().min(1).max(20),
    })).min(1, 'La bolsa está vacía'),
    envio: z.discriminatedUnion('tipo', [
        z.object({ tipo: z.literal('retiro'), local: z.string().trim().max(100).optional() }),   // local: en cuál retira
        z.object({ tipo: z.literal('domicilio'), direccion }),
        z.object({ tipo: z.literal('sucursal'), direccion }),   // sucursal del correo más cercana a la dirección
    ]),
    pago: z.object({ metodo: z.enum(MEDIOS_PAGO) }),
    cupon: z.string().trim().optional().nullable(),
    contacto: z.object({
        nombre: z.string().trim().min(2, 'Ingresá tu nombre'),
        email: z.string().trim().toLowerCase().email('Email inválido'),
        telefono: z.string().trim().optional().nullable(),
        // Si compra con sesión, el DNI queda guardado en su cuenta para la próxima vez
        dni: z.string().trim().transform((d) => d.replace(/\./g, ''))
            .pipe(z.string().regex(/^\d{7,8}$/, 'El DNI tiene 7 u 8 números')).optional().nullable(),
    }),
});

// Con token: el pedido queda en "Mis pedidos". Sin token: compra de invitado.
router.post('/pedidos', tokenOpcional, validar(esquemaPedido), async (req, res) => {
    const pedido = await enTransaccion(async (tx) => {
        const creado = await crearPedido(tx, { ...req.body, usuarioId: req.usuario?.id });
        if (req.usuario && req.body.contacto.dni) {
            await tx.query('UPDATE usuarios SET dni = $2 WHERE id = $1', [req.usuario.id, req.body.contacto.dni]);
        }
        return creado;
    });
    res.status(201).json({ pedido });
});

export default router;
