import { Link, useOutletContext, useParams } from 'react-router-dom';
import Icono from '../../../components/ui/Icono';
import EstadoBadge from '../../../components/ui/EstadoBadge';
import EstadoVacio from '../../../components/ui/EstadoVacio';
import ImagenProducto from '../../../components/ui/ImagenProducto';
import SeguimientoPedido from '../../../components/tienda/SeguimientoPedido';
import Totales from '../../../components/tienda/Totales';
import { formatoPrecio } from '../../../utils/formato';

// /cuenta/pedidos/:numero
export default function DetallePedido() {
    const { numero } = useParams();
    const { pedidos } = useOutletContext();
    const pedido = pedidos.find((p) => p.numero === numero);

    const volver = (
        <Link to="/cuenta/pedidos" className="link-texto detalle-pedido__volver">
            <Icono nombre="flechaIzq" tamanio={14} /> Mis pedidos
        </Link>
    );

    if (!pedido) {
        return (
            <section className="detalle-pedido">
                {volver}
                <EstadoVacio icono="bolsa" titulo="No encontramos ese pedido" texto={`Revisá el número ${numero} o volvé a tus pedidos.`} />
            </section>
        );
    }

    const subtotal = pedido.productos.reduce((suma, p) => suma + p.precio * p.cantidad, 0);
    const cancelado = pedido.estado.toLowerCase() === 'cancelado';

    return (
        <section className="detalle-pedido" aria-labelledby="titulo-pedido">
            {volver}

            <div className="detalle-pedido__cabecera">
                <h2 id="titulo-pedido" className="cuenta-titulo">Pedido {pedido.numero}</h2>
                <EstadoBadge estado={pedido.estado} />
            </div>

            <div className="detalle-pedido__grilla">
                <div className="cuenta-tarjeta">
                    <h3 className="etiqueta cuenta-tarjeta__titulo">Seguimiento</h3>
                    <SeguimientoPedido pasos={pedido.seguimiento} />
                </div>

                <div className="cuenta-tarjeta">
                    <h3 className="etiqueta cuenta-tarjeta__titulo">Productos</h3>
                    <ul className="detalle-pedido__productos">
                        {pedido.productos.map((p) => (
                            <li key={p.id}>
                                <ImagenProducto src={p.imagen} alt={p.nombre} />
                                <div>
                                    <p>{p.nombre}</p>
                                    <p className="detalle-pedido__variante">{p.color} · {p.talle} · x{p.cantidad}</p>
                                </div>
                                <p className="detalle-pedido__precio">{formatoPrecio(p.precio * p.cantidad)}</p>
                            </li>
                        ))}
                    </ul>
                    <Totales
                        variante="admin"
                        filas={[{ texto: pedido.envio.texto, valor: pedido.envio.costo > 0 ? pedido.envio.costo : 'Gratis' }]}
                        total={subtotal + pedido.envio.costo}
                    />
                </div>

                <div className="cuenta-tarjeta detalle-pedido__entrega">
                    <h3 className="etiqueta cuenta-tarjeta__titulo">Entrega</h3>
                    <p>{pedido.entrega.map((linea) => <span key={linea}>{linea}<br /></span>)}</p>
                    <p className="detalle-pedido__pago">{pedido.pago}</p>
                    {!cancelado && (
                        <div className="detalle-pedido__acciones">
                            <Link to={`/arrepentimiento?pedido=${pedido.numero}`} className="btn btn--contorno btn--chico">Arrepentimiento</Link>
                            <Link to={`/ayuda/cambios?pedido=${pedido.numero}`} className="btn btn--contorno btn--chico">Pedir un cambio</Link>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
