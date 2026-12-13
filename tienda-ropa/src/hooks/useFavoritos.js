import { createContext, useContext } from 'react';

// Favoritos compartidos por toda la tienda (los corazones). Los datos los maneja <FavoritosProvider>.
export const FavoritosContext = createContext(null);

// En cualquier página o componente:
// const { favoritos, esFavorito, alternar, cargando } = useFavoritos();
// esFavorito(producto) -> true/false · alternar(producto): lo agrega o lo saca
// favoritos: [producto en listado] (lo que muestra "Mis favoritos")
export function useFavoritos() {
    const favoritos = useContext(FavoritosContext);
    if (!favoritos) throw new Error('useFavoritos tiene que usarse adentro de <FavoritosProvider>');
    return favoritos;
}
