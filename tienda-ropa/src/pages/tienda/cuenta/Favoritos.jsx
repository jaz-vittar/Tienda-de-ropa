import { Link } from 'react-router-dom';
import TarjetaProducto from '../../../components/tienda/TarjetaProducto';
import { TarjetasCargando } from '../../../components/tienda/TarjetaCargando';
import EstadoVacio from '../../../components/ui/EstadoVacio';
import { useFavoritos } from '../../../hooks/useFavoritos';

// Los favoritos de la cuenta (GET /cuenta/favoritos). Tocar el corazón lo saca de la lista.
export default function Favoritos() {
    const { favoritos, cargando } = useFavoritos();

    return (
        <section className="favoritos" aria-labelledby="titulo-favoritos">
            <h2 id="titulo-favoritos" className="cuenta-titulo">
                Favoritos {!cargando && <span className="cursiva favoritos__cantidad">({favoritos.length})</span>}
            </h2>

            {cargando ? (
                <div className="favoritos__grilla"><TarjetasCargando cantidad={3} /></div>
            ) : favoritos.length > 0 ? (
                <div className="favoritos__grilla">
                    {favoritos.map((producto) => (
                        <TarjetaProducto key={producto.slug} producto={producto} disposicion="apilada" />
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
