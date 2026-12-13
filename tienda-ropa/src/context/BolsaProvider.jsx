import { useEffect, useState } from 'react';
import { BolsaContext } from '../hooks/useBolsa';
import { buscarPorSlug, fotoDe } from '../datos/catalogo';

const clave = 'hibia-bolsa'; // dónde se guarda en el navegador

// Cupones de ejemplo: porcentaje de descuento, o vencido con su fecha
const cupones = {
    HIBIA10: { porcentaje: 10 },
    VERANO20: { porcentaje: 20 },
    PRIMAVERA: { vencio: '30/11' },
};

// Bolsa de ejemplo la primera vez que se entra (dos prendas)
function bolsaDeEjemplo() {
    const prenda = (slug, color, talle, stock) => {
        const p = buscarPorSlug(slug);
        return {
            id: `${slug}|${color}|${talle}`, slug, nombre: p.nombre, color, talle,
            precio: p.precio, precioOferta: p.precioOferta, stock, cantidad: 1, imagen: fotoDe(slug, color),
        };
    };
    return [
        prenda('vestido-lucca', 'Chocolate', 'S', 2),
        prenda('pantalon-lagos', 'Negro', 'M', 8),
    ];
}

// Lo guardado en el navegador; si no hay nada (o está roto), la bolsa de ejemplo.
// Se sacan las prendas que ya no están en el catálogo.
function leerGuardada() {
    try {
        const guardada = JSON.parse(localStorage.getItem(clave));
        return Array.isArray(guardada) ? guardada.filter((item) => buscarPorSlug(item.slug)) : bolsaDeEjemplo();
    } catch {
        return bolsaDeEjemplo();
    }
}

// Envuelve la app: la bolsa queda igual al cambiar de página y al recargar
export default function BolsaProvider({ children }) {
    const [items, setItems] = useState(leerGuardada);
    const [abierta, setAbierta] = useState(false);
    // Cupón aplicado: { codigo, porcentaje } (lo usan la página de la bolsa y el checkout)
    const [cupon, setCupon] = useState(null);

    useEffect(() => {
        localStorage.setItem(clave, JSON.stringify(items));
    }, [items]);

    const cantidad = items.reduce((suma, i) => suma + i.cantidad, 0);
    const subtotal = items.reduce((suma, i) => suma + (i.precioOferta ?? i.precio) * i.cantidad, 0);
    const descuento = cupon ? Math.round((subtotal * cupon.porcentaje) / 100) : 0;

    // Devuelve el texto del error, o null si se aplicó
    const aplicarCupon = (texto) => {
        const codigo = texto.trim().toUpperCase();
        if (!codigo) return 'Escribí un código.';
        const datos = cupones[codigo];
        if (!datos) return 'Ese código no existe. Revisá que esté bien escrito.';
        if (datos.vencio) return `No pudimos aplicar el cupón: venció el ${datos.vencio}.`;
        setCupon({ codigo, porcentaje: datos.porcentaje });
        return null;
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
