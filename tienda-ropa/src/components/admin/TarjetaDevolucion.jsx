import { Link } from 'react-router-dom';
import Icono from '../ui/Icono';
import ImagenProducto from '../ui/ImagenProducto';
import EstadoBadge from '../ui/EstadoBadge';
import '../../styles/admin/clientes-cupones-devoluciones.css';

// Solicitud de cambio, devolución o arrepentimiento: foto, número + tipo, clienta y pedido, motivo,
// estado y (si está pendiente) los botones Rechazar / Aprobar.
// devolucion: { id: 'DEV-0031', tipo: 'Cambio' | 'Devolución' | 'Arrepentimiento', estado, cliente, pedido, motivo, imagen, producto }
export default function TarjetaDevolucion({ devolucion, onAprobar, onRechazar }) {
    const { id, tipo, estado, cliente, pedido, motivo, imagen, producto } = devolucion;
    const pendiente = estado === 'Pendiente';

    return (
        <article className="tarjeta-devolucion" aria-labelledby={`dev-${id}`}>
            <ImagenProducto src={imagen} alt={producto} className="tarjeta-devolucion__foto" />

            <div className="tarjeta-devolucion__info">
                <div className="tarjeta-devolucion__titulo">
                    <h2 id={`dev-${id}`} className="tarjeta-devolucion__numero">{id}</h2>
                    <EstadoBadge estado={tipo} />
                </div>
                <p className="tarjeta-devolucion__cliente">
                    {cliente} · pedido <Link to={`/admin/pedidos/${pedido}`}>{pedido}</Link>
                </p>
                <p className="tarjeta-devolucion__motivo">
                    {producto && <>{producto} · </>}Motivo: {motivo}
                </p>
            </div>

            <div className="tarjeta-devolucion__lado">
                <EstadoBadge estado={estado} />
                {pendiente && (
                    <div className="tarjeta-devolucion__acciones">
                        <button type="button" className="btn btn--contorno btn--chico" onClick={onRechazar}>Rechazar</button>
                        <button type="button" className="btn btn--chico" onClick={onAprobar}>
                            <Icono nombre="check" tamanio={14} /> Aprobar y reingresar stock
                        </button>
                    </div>
                )}
            </div>
        </article>
    );
}
