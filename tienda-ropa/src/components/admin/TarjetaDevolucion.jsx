import ImagenProducto from '../ui/ImagenProducto';
import EstadoBadge from '../ui/EstadoBadge';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/admin/clientes-cupones-devoluciones.css';

// Solicitud de devolución, cambio o arrepentimiento.
// devolucion: { numero, tipo: 'Devolución' | 'Cambio' | 'Arrepentimiento', estado, cliente, pedido, fecha,
//               motivo, monto, productos: [{ id, imagen, nombre, detalle }] }
// Los botones Aprobar / Rechazar solo aparecen si el estado es Pendiente.
export default function TarjetaDevolucion({ devolucion, onAprobar, onRechazar, onVer }) {
    const { numero, tipo, estado, cliente, pedido, fecha, motivo, monto, productos = [] } = devolucion;
    const pendiente = String(estado).toLowerCase() === 'pendiente';

    return (
        <article className="tarjeta-devolucion">
            <div className="tarjeta-devolucion__cabecera">
                <div>
                    <p className="etiqueta tarjeta-devolucion__numero">#{numero}</p>
                    <h3 className="tarjeta-devolucion__cliente">{cliente}</h3>
                    <p className="tarjeta-devolucion__meta">Pedido #{pedido} · {fecha}</p>
                </div>
                <div className="tarjeta-devolucion__badges">
                    <EstadoBadge estado={tipo} />
                    <EstadoBadge estado={estado} />
                </div>
            </div>

            <ul className="tarjeta-devolucion__productos">
                {productos.map((p) => (
                    <li key={p.id}>
                        <ImagenProducto src={p.imagen} alt={p.nombre} />
                        <div>
                            <p>{p.nombre}</p>
                            {p.detalle && <p className="tarjeta-devolucion__detalle">{p.detalle}</p>}
                        </div>
                    </li>
                ))}
            </ul>

            {motivo && (
                <p className="tarjeta-devolucion__motivo">
                    <span className="etiqueta">Motivo</span>
                    <span className="cursiva">“{motivo}”</span>
                </p>
            )}

            <div className="tarjeta-devolucion__pie">
                {monto != null && <p className="tarjeta-devolucion__monto">{formatoPrecio(monto)}</p>}
                <div className="tarjeta-devolucion__acciones">
                    {onVer && <button type="button" className="link-subrayado" onClick={onVer}>Ver detalle</button>}
                    {pendiente && onRechazar && <button type="button" className="btn btn--contorno btn--chico" onClick={onRechazar}>Rechazar</button>}
                    {pendiente && onAprobar && <button type="button" className="btn btn--chico" onClick={onAprobar}>Aprobar</button>}
                </div>
            </div>
        </article>
    );
}
