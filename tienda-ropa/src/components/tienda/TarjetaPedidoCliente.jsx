import { Link } from 'react-router-dom';
import ImagenProducto from '../ui/ImagenProducto';
import EstadoBadge from '../ui/EstadoBadge';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/tienda/mi-cuenta.css';

// Fila de "Mis pedidos".  pedido: { numero, fecha, prendas, imagenes: [], estado, total }
export default function TarjetaPedidoCliente({ pedido }) {
    const { numero, fecha, prendas, imagenes = [], estado, total } = pedido;

    return (
        <article className="tarjeta-pedido">
            <div className="tarjeta-pedido__fotos">
                {imagenes.slice(0, 3).map((src) => (
                    <ImagenProducto key={src} src={src} className="tarjeta-pedido__foto" />
                ))}
            </div>
            <div className="tarjeta-pedido__datos">
                <p className="etiqueta">{numero}</p>
                <p className="tarjeta-pedido__fecha">{fecha} · {prendas} {prendas === 1 ? 'prenda' : 'prendas'}</p>
            </div>
            <EstadoBadge estado={estado} className="tarjeta-pedido__estado" />
            <p className="tarjeta-pedido__total">{formatoPrecio(total)}</p>
            <Link to={`/cuenta/pedidos/${numero}`} className="btn btn--contorno btn--chico tarjeta-pedido__boton">Ver detalle</Link>
        </article>
    );
}
