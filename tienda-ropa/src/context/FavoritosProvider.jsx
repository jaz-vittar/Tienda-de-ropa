import { useEffect, useState } from 'react';
import { FavoritosContext } from '../hooks/useFavoritos';
import { useSesion } from '../hooks/useSesion';
import { cuenta } from '../api';

// Favoritos de la cuenta (GET/POST/DELETE /cuenta/favoritos).
// Sin sesión los corazones funcionan igual, pero quedan solo mientras la página está abierta.
export default function FavoritosProvider({ children }) {
    const { token } = useSesion();
    const clave = token ?? 'invitado';

    // La lista es de una sesión: al salir o entrar con otra cuenta se arranca de cero
    const [guardados, setGuardados] = useState({ clave: 'invitado', lista: [], cargando: false });
    const actual = guardados.clave === clave ? guardados : { clave, lista: [], cargando: Boolean(token) };

    useEffect(() => {
        if (!token) return undefined;
        let vigente = true;
        cuenta.favoritos()
            .then((lista) => vigente && setGuardados({ clave: token, lista, cargando: false }))
            .catch(() => vigente && setGuardados({ clave: token, lista: [], cargando: false }));
        return () => { vigente = false; };
    }, [token]);

    const esFavorito = (producto) => actual.lista.some((p) => p.slug === producto.slug);

    // Cambia el corazón al instante y después avisa a la API; si falla, lo vuelve atrás
    const alternar = (producto) => {
        const estaba = esFavorito(producto);
        const cambiar = (sacar) => setGuardados((g) => {
            const base = g.clave === clave ? g : { clave, lista: [], cargando: false };
            const sin = base.lista.filter((p) => p.slug !== producto.slug);
            return { ...base, lista: sacar ? sin : [...sin, producto] };
        });
        cambiar(estaba);
        if (!token || producto.id == null) return;
        (estaba ? cuenta.quitarFavorito(producto.id) : cuenta.agregarFavorito(producto.id))
            .catch(() => cambiar(!estaba));
    };

    const valor = { favoritos: actual.lista, cargando: actual.cargando, esFavorito, alternar };

    return <FavoritosContext.Provider value={valor}>{children}</FavoritosContext.Provider>;
}
