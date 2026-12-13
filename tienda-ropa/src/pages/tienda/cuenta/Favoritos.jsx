import { useState } from 'react';
import { Link } from 'react-router-dom';
import TarjetaProducto from '../../../components/tienda/TarjetaProducto';
import EstadoVacio from '../../../components/ui/EstadoVacio';
import { buscarPorSlug } from '../../../datos/catalogo';

// Favoritos de ejemplo
const favoritosEjemplo = ['vestido-halter', 'blazer-corvus', 'aros-brillos', 'bolso-tachas'].map(buscarPorSlug);

export default function Favoritos() {
    const [favoritos, setFavoritos] = useState(favoritosEjemplo);

    // Tocar el corazón lo saca de la lista
    const quitar = (producto) => {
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
                <EstadoVacio icono="corazon" titulo="Todavía no hay favoritos" texto="Tocá el corazón de cualquier prenda para guardarla acá.">
                    <Link to="/novedades" className="btn">Explorar</Link>
                </EstadoVacio>
            )}
        </section>
    );
}
