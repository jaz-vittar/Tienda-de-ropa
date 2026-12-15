import { useEffect, useState } from 'react';

// Devuelve el valor recién cuando deja de cambiar por un momento (ej: mientras se escribe en un
// buscador), así no se le pide un resultado a la API por cada letra.
export function useDemorado(valor, espera = 250) {
    const [demorado, setDemorado] = useState(valor);
    useEffect(() => {
        const reloj = setTimeout(() => setDemorado(valor), espera);
        return () => clearTimeout(reloj);
    }, [valor, espera]);
    return demorado;
}
