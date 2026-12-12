import { useEffect, useState } from 'react';

// ¿La tabla entra en el lugar que tiene? Si no, se muestra como tarjetas.
// Depende del espacio real, no del tamaño de la pantalla: con el menú lateral abierto una
// tabla ancha (ej: pedidos) puede no entrar ni en una compu chica.
//
//   const [ref, angosta] = useTablaAngosta();
//   <div ref={ref} className={`tabla-admin ${angosta ? 'tabla-admin--tarjetas' : ''}`}><table>...</table></div>
//
// clase: la que pone el modo tarjetas (por defecto 'tabla-admin--tarjetas'; la matriz de stock usa 'matriz--tarjetas').
// Lo que necesita la tabla es su min-width del CSS (ej: .pedidos-admin .tabla-admin table { min-width: 1000px }),
// o más si el contenido es más ancho.
export function useTablaAngosta(clase = 'tabla-admin--tarjetas') {
    // Se guarda la caja cuando aparece en pantalla (sirve también si la tabla se muestra más tarde, ej: en una pestaña)
    const [caja, setCaja] = useState(null);
    const [angosta, setAngosta] = useState(false);

    useEffect(() => {
        const tabla = caja?.querySelector('table');
        if (!tabla) return undefined;
        // Como tarjetas no se puede medir (el min-width es 0): se saca la clase un instante
        const medir = () => {
            const enTarjetas = caja.classList.contains(clase);
            if (enTarjetas) caja.classList.remove(clase);
            const ancho = Math.max(parseFloat(getComputedStyle(tabla).minWidth) || 0, tabla.scrollWidth);
            if (enTarjetas) caja.classList.add(clase);
            return ancho;
        };
        let necesita = 0;
        let activo = true;
        const revisar = () => {
            if (!activo) return;
            // Como tabla, el ancho real se ve directo; como tarjetas, se usa el último medido
            if (!necesita || !caja.classList.contains(clase)) necesita = medir();
            setAngosta(caja.clientWidth + 1 < necesita);
        };
        // ResizeObserver avisa apenas empieza a observar y cada vez que cambia el ancho
        const observador = new ResizeObserver(revisar);
        observador.observe(caja);
        // Las fuentes de la página pueden terminar de cargar después y ensanchar el texto
        document.fonts?.ready.then(() => { necesita = 0; revisar(); });
        return () => {
            activo = false;
            observador.disconnect();
        };
    }, [caja, clase]);

    return [setCaja, angosta];
}
