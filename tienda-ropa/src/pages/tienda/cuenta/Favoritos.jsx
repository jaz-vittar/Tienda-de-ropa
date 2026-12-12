import { useState } from 'react';
import { Link } from 'react-router-dom';
import TarjetaProducto from '../../../components/tienda/TarjetaProducto';
import EstadoVacio from '../../../components/ui/EstadoVacio';

// TODO: reemplazar por los favoritos guardados en la cuenta (back)
const favoritosEjemplo = [
    { slug: 'vestido-midi-velvet', nombre: 'Vestido midi velvet', precio: 205000, nuevo: true, imagen: null },
    { slug: 'blazer-cruzado-marfil', nombre: 'Blazer cruzado marfil', precio: 264000, nuevo: true, imagen: null },
    { slug: 'aros-dorados', nombre: 'Aros dorados', precio: 34000, nuevo: true, imagen: null },
    { slug: 'sandalias-velvet', nombre: 'Sandalias velvet', precio: 142000, imagen: null },
];

export default function Favoritos() {
    const [favoritos, setFavoritos] = useState(favoritosEjemplo);

    // Tocar el corazón lo saca de la lista
    const quitar = (producto) => {
        // TODO: avisar al back
        setFavoritos((lista) => lista.filter((p) => p.slug !== producto.slug));
    };

    return (
        <section className="favoritos" aria-labelledby="titulo-favoritos">
            <h2 id="titulo-favoritos" className="cuenta-titulo">
                Favoritos <span className="cursiva favoritos__cantidad">({favoritos.length})</span>
            </h2>

            {favoritos.length > 0 ? (
                <div className="favoritos__grilla">
                    {favoritos.map((producto) => (
                        <TarjetaProducto
                            key={producto.slug}
                            producto={producto}
                            disposicion="apilada"
                            favorito
                            onFavorito={quitar}
                        />
                    ))}
                </div>
            ) : (
                <EstadoVacio icono="corazon" titulo="Todavía no guardaste favoritos" texto="Tocá el corazón de una prenda para guardarla acá.">
                    <Link to="/novedades" className="btn">Ver novedades</Link>
                </EstadoVacio>
            )}
        </section>
    );
}
