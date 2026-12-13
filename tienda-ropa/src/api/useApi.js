import { useCallback, useEffect, useState } from 'react';

// Para pantallas que cargan datos al abrirse. Uso:
//   const { datos, cargando, error, recargar } = useApi(() => catalogo.producto(slug), [slug]);
//   if (cargando && !datos) return <p>Cargando...</p>;
//   if (error?.status === 404) return <NoEncontrada />;
// Vuelve a pedir cuando cambia algo de la lista (como useEffect). error es un ErrorApi o null.
// Mientras recarga (por ejemplo, al cambiar de página) datos sigue teniendo lo anterior.
export function useApi(funcion, dependencias = []) {
    const [vuelta, setVuelta] = useState(0);
    const clave = JSON.stringify([...dependencias, vuelta]);   // qué pedido es el actual
    const [resultado, setResultado] = useState({ clave: null, datos: null, error: null });

    useEffect(() => {
        let vigente = true;   // si cambian las dependencias antes de que llegue la respuesta, se ignora la vieja
        funcion()
            .then((datos) => vigente && setResultado({ clave, datos, error: null }))
            .catch((error) => vigente && setResultado({ clave, datos: null, error }));
        return () => { vigente = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [clave]);

    const recargar = useCallback(() => setVuelta((v) => v + 1), []);
    const cargando = resultado.clave !== clave;
    return { datos: resultado.datos, cargando, error: cargando ? null : resultado.error, recargar };
}
