// Qué categorías se ven en el menú de la tienda.
// La API todavía no guarda si una categoría está activa, así que lo que se
// activa o desactiva en /admin/categorias queda guardado en este navegador.
import { useSyncExternalStore } from 'react';

const CLAVE = 'hibia-categorias-ocultas';
const EVENTO = 'hibia-categorias';
const ocultasPorDefecto = ['gorras'];

function leer() {
    try {
        const valor = JSON.parse(localStorage.getItem(CLAVE));
        return Array.isArray(valor) ? valor : ocultasPorDefecto;
    } catch {
        return ocultasPorDefecto;
    }
}

export const estaActiva = (id) => !leer().includes(id);

export function guardarActiva(id, activa) {
    const ocultas = leer().filter((otra) => otra !== id);
    localStorage.setItem(CLAVE, JSON.stringify(activa ? ocultas : [...ocultas, id]));
    window.dispatchEvent(new Event(EVENTO));
}

const suscribir = (aviso) => {
    window.addEventListener(EVENTO, aviso);
    window.addEventListener('storage', aviso); // cambios hechos en otra pestaña
    return () => {
        window.removeEventListener(EVENTO, aviso);
        window.removeEventListener('storage', aviso);
    };
};

// Devuelve las ids ocultas y se actualiza solo cuando cambian
export function useCategoriasOcultas() {
    const texto = useSyncExternalStore(suscribir, () => localStorage.getItem(CLAVE));
    try {
        const valor = JSON.parse(texto);
        return Array.isArray(valor) ? valor : ocultasPorDefecto;
    } catch {
        return ocultasPorDefecto;
    }
}
