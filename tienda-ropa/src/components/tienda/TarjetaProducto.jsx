import { Link } from 'react-router-dom';
import Icono from '../ui/Icono';
import ImagenProducto from '../ui/ImagenProducto';
import Precio from './Precio';
import { useFavoritos } from '../../hooks/useFavoritos';
import '../../styles/tienda/tarjeta-producto.css';

// Elige una sola etiqueta para la foto, en orden de prioridad
function elegirBadge(producto) {
    if (producto.agotado ?? producto.sinStock) return { texto: 'Agotado', clase: 'badge--agotado' };
    if (producto.precioOferta && producto.precioOferta < producto.precio) {
        const descuento = Math.round((1 - producto.precioOferta / producto.precio) * 100);
        return { texto: `-${descuento}%`, clase: 'badge--oferta' };
    }
    if (producto.ultimasUnidades) return { texto: 'Últimas unidades', clase: 'badge--ultimas' };
    if (producto.nuevo) return { texto: 'Nuevo', clase: 'badge--nuevo' };
    return null;
}

// producto: { id, slug, nombre, precio, precioOferta, imagen, nuevo, ultimasUnidades, sinStock } (el de la API)
// El corazón usa los favoritos de la cuenta (useFavoritos). favorito / onFavorito solo hacen falta para cambiarlo.
// disposicion 'fila': nombre y precio en la misma línea (desktop). 'apilada': uno debajo del otro (mobile).
export default function TarjetaProducto({ producto, disposicion = 'fila', favorito, onFavorito, onAgregarRapido }) {
    const favoritos = useFavoritos();
    const marcado = favorito ?? favoritos.esFavorito(producto);
    const alternarFavorito = onFavorito ?? favoritos.alternar;
    const { slug, nombre, precio, precioOferta, imagen } = producto;
    const agotado = producto.agotado ?? producto.sinStock;
    const badge = elegirBadge(producto);
    const url = `/producto/${slug}`;

    return (
        <article className={`tarjeta-producto tarjeta-producto--${disposicion} ${agotado ? 'tarjeta-producto--sin-stock' : ''}`}>
            <div className="tarjeta-producto__foto foto-zoom">
                <Link to={url} tabIndex={-1} aria-hidden="true">
                    <ImagenProducto src={imagen} proporcion="2 / 3" />
                </Link>
                {badge && <span className={`badge tarjeta-producto__badge ${badge.clase}`}>{badge.texto}</span>}
                {alternarFavorito && (
                    <button
                        type="button"
                        className={`tarjeta-producto__favorito ${marcado ? 'activo' : ''}`}
                        aria-pressed={marcado}
                        aria-label={marcado ? `Quitar ${nombre} de favoritos` : `Guardar ${nombre} en favoritos`}
                        onClick={() => alternarFavorito(producto)}
                    >
                        <Icono nombre="corazon" tamanio={16} />
                    </button>
                )}
                {onAgregarRapido && !agotado && (
                    <button type="button" className="btn btn--chico agregar-rapido" onClick={() => onAgregarRapido(producto)}>
                        Agregar rápido
                    </button>
                )}
            </div>
            <div className="tarjeta-producto__info">
                <h3 className="tarjeta-producto__nombre etiqueta"><Link to={url}>{nombre}</Link></h3>
                <Precio precio={precio} oferta={precioOferta} />
            </div>
        </article>
    );
}
