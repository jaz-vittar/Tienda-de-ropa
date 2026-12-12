import ImagenProducto from '../ui/ImagenProducto';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/admin/pedidos.css';

// Fila de producto dentro del detalle de un pedido: foto, nombre, "Marfil · S · SKU", x1 y el total
// producto: { imagen, nombre, color, talle, sku, cantidad, precio }
export default function LineaProductoPedido({ producto }) {
    const { imagen, nombre, color, talle, sku, cantidad, precio } = producto;
    const detalle = [color, talle, sku && `SKU ${sku}`].filter(Boolean).join(' · ');

    return (
        <div className="linea-pedido">
            <ImagenProducto src={imagen} alt={nombre} />
            <div className="linea-pedido__info">
                <p className="linea-pedido__nombre">{nombre}</p>
                <p className="linea-pedido__detalle">{detalle}</p>
            </div>
            <p className="linea-pedido__cantidad">
                <span className="visually-hidden">Cantidad: </span>x{cantidad}
            </p>
            <p className="linea-pedido__total">{formatoPrecio(cantidad * precio)}</p>
        </div>
    );
}
