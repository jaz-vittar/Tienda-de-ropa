import { useEffect, useState } from 'react';
import { BolsaContext } from '../hooks/useBolsa';
import { compra } from '../api';

const clave = 'hibia-bolsa'; // dónde se guarda en el navegador

// Lo guardado en el navegador; si no hay nada (o está roto), la bolsa vacía.
// Cada ítem: { id: 'slug|Color|Talle', productoId, slug, nombre, color, talle, precio, precioOferta, stock, cantidad, imagen }
function leerGuardada() {
    try {
        const guardada = JSON.parse(localStorage.getItem(clave));
        return Array.isArray(guardada) ? guardada : [];
    } catch {
        return [];
    }
}

// Lo que descuenta el cupón sobre el subtotal (mismo cálculo que el back)
const descuentoDe = (cupon, subtotal) => {
    if (!cupon) return 0;
    if (cupon.tipo === 'porcentaje') return Math.round((subtotal * cupon.valor) / 100);
    if (cupon.tipo === 'monto') return Math.min(cupon.valor, subtotal);
    return 0;
};

// Envuelve la app: la bolsa queda igual al cambiar de página y al recargar
export default function BolsaProvider({ children }) {
    const [items, setItems] = useState(leerGuardada);
    const [abierta, setAbierta] = useState(false);
    // Cupón aplicado: { codigo, tipo: 'porcentaje' | 'monto' | 'envio', valor, texto } (lo usan la bolsa y el checkout)
    const [cupon, setCupon] = useState(null);

    useEffect(() => {
        localStorage.setItem(clave, JSON.stringify(items));
    }, [items]);

    const cantidad = items.reduce((suma, i) => suma + i.cantidad, 0);
    const subtotal = items.reduce((suma, i) => suma + (i.precioOferta ?? i.precio) * i.cantidad, 0);
    const descuento = descuentoDe(cupon, subtotal);

    // Lo valida la API (POST /cupones/validar). Devuelve (promesa) el texto del error, o null si se aplicó.
    const aplicarCupon = async (texto) => {
        const codigo = texto.trim().toUpperCase();
        if (!codigo) return 'Escribí un código.';
        try {
            const datos = await compra.validarCupon(codigo, subtotal);
            const textoCupon = datos.tipo === 'porcentaje' ? `${datos.valor}% off` : datos.tipo === 'monto' ? 'descuento' : 'envío gratis';
            setCupon({ codigo: datos.codigo, tipo: datos.tipo, valor: datos.valor, texto: textoCupon });
            return null;
        } catch (error) {
            return error.mensaje;
        }
    };

    // Si ya está la misma prenda (mismo color y talle) suma la cantidad, si no la agrega.
    // Nunca pasa del stock. Después abre la bolsa.
    const agregar = (nuevo, cuantas = 1) => {
        const tope = nuevo.stock ?? Infinity;
        setItems((lista) => {
            const existe = lista.find((i) => i.id === nuevo.id);
            if (!existe) return [...lista, { ...nuevo, cantidad: Math.min(cuantas, tope) }];
            return lista.map((i) => (i.id === nuevo.id ? { ...i, cantidad: Math.min(i.cantidad + cuantas, tope) } : i));
        });
        setAbierta(true);
    };

    // Al confirmar la compra
    const vaciar = () => {
        setItems([]);
        setCupon(null);
    };

    const cambiarCantidad = (id, nueva) =>
        setItems((lista) => lista.map((i) => (i.id === id ? { ...i, cantidad: nueva } : i)));

    const eliminar = (id) => setItems((lista) => lista.filter((i) => i.id !== id));

    const valor = {
        items, cantidad, subtotal, agregar, cambiarCantidad, eliminar, vaciar,
        cupon, descuento, aplicarCupon, quitarCupon: () => setCupon(null),
        abierta, abrir: () => setAbierta(true), cerrar: () => setAbierta(false),
    };

    return <BolsaContext.Provider value={valor}>{children}</BolsaContext.Provider>;
}
