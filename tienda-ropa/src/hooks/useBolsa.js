import { createContext, useContext } from 'react';

// La bolsa (carrito) compartida por toda la tienda. Los datos los maneja <BolsaProvider>.
export const BolsaContext = createContext(null);

// En cualquier página o componente:
// const { items, cantidad, subtotal, agregar, cambiarCantidad, eliminar, vaciar, abierta, abrir, cerrar } = useBolsa();
// agregar(prenda, cantidad): cantidad es opcional (1 si no se pasa)
// Cupón: const { cupon, descuento, aplicarCupon, quitarCupon } = useBolsa();
export function useBolsa() {
    const bolsa = useContext(BolsaContext);
    if (!bolsa) throw new Error('useBolsa tiene que usarse adentro de <BolsaProvider>');
    return bolsa;
}
