import Icono from '../ui/Icono';
import ImagenProducto from '../ui/ImagenProducto';
import Totales from './Totales';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/tienda/checkout.css';

// "Tu pedido" del checkout.  envio: número o texto ("A calcular").  cupon: código para la fila de descuento
export default function ResumenPedido({ items, envio = 'A calcular', descuento = 0, cupon, titulo = 'Tu pedido' }) {
    const subtotal = items.reduce((suma, i) => suma + (i.precioOferta ?? i.precio) * i.cantidad, 0);
    const total = subtotal - descuento + (typeof envio === 'number' ? envio : 0);

    const filas = [
        { texto: 'Subtotal', valor: subtotal },
        ...(descuento ? [{ texto: cupon ? `Descuento (${cupon})` : 'Descuento', valor: `− ${formatoPrecio(descuento)}` }] : []),
        { texto: 'Envío', valor: envio === 0 ? 'Gratis' : envio },
    ];

    return (
        <aside className="resumen-pedido">
            <h2 className="resumen-pedido__titulo">{titulo}</h2>
            <ul className="resumen-pedido__items">
                {items.map((item) => (
                    <li key={item.id} className="resumen-pedido__item">
                        <ImagenProducto src={item.imagen} />
                        <div>
                            <p className="resumen-pedido__nombre">{item.nombre}</p>
                            <p className="resumen-pedido__variante">{item.color} · {item.talle} · x{item.cantidad}</p>
                        </div>
                        <p>{formatoPrecio((item.precioOferta ?? item.precio) * item.cantidad)}</p>
                    </li>
                ))}
            </ul>
            <Totales filas={filas} total={total} />
            <p className="resumen-pedido__seguro">
                <Icono nombre="escudo" tamanio={15} />
                Pago protegido. No guardamos los datos de tu tarjeta.
            </p>
        </aside>
    );
}
