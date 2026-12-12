import Icono from '../ui/Icono';
import '../../styles/tienda/mi-cuenta.css';

// Pasos del pedido para el cliente (Pedido recibido, Pago aprobado...).
// pasos: [{ texto, detalle, hecho }]  (hecho: círculo velvet con check)
export default function SeguimientoPedido({ pasos }) {
    return (
        <ol className="seguimiento">
            {pasos.map((paso) => (
                <li key={paso.texto} className={`seguimiento__paso ${paso.hecho ? 'seguimiento__paso--hecho' : ''}`}>
                    <span className="seguimiento__punto" aria-hidden="true">
                        {paso.hecho && <Icono nombre="check" tamanio={12} grosor={2} />}
                    </span>
                    <div>
                        <p className="seguimiento__texto">
                            {paso.texto}
                            <span className="visually-hidden">{paso.hecho ? ' (listo)' : ' (pendiente)'}</span>
                        </p>
                        {paso.detalle && <p className="seguimiento__detalle">{paso.detalle}</p>}
                    </div>
                </li>
            ))}
        </ol>
    );
}
