// Qué categorías se ven en el menú de la tienda: GET /categorias trae `activo` en cada una
// y se cambia desde /admin/categorias (admin.activarCategoria).
import { catalogo, useApi } from '../api';

// Slug que usa la API para una categoría del panel: las de ropa van solas ('vestidos') y las
// subcategorías de accesorios llevan el padre adelante ('accesorios-gorras')
export const slugApi = (categoria) => (categoria.padre && categoria.padre !== 'mujer'
    ? `${categoria.padre}-${categoria.slug}`
    : categoria.slug);

// Slugs de las categorías ocultas. Se vuelven a pedir cada vez que cambian las dependencias
// (el menú las pide al abrirse, así toma lo último que se cambió en el admin)
export function useCategoriasOcultas(dependencias = []) {
    const { datos } = useApi(() => catalogo.categorias(), dependencias);
    return (datos ?? []).filter((c) => c.activo === false).map((c) => c.slug);
}
