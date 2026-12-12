import Icono from '../ui/Icono';
import '../../styles/admin/pedidos.css';

const pasosPorDefecto = ['Pendiente de pago', 'Pagado', 'En preparación', 'Enviado', 'Entregado'];

// Línea de estados del pedido: los pasos hechos llevan check y el actual va en velvet.
// actual: índice del paso actual.  fechas: ['12/12 10:30', ...] opcional por paso.
// cancelado: todo apagado (el pedido no sigue)
export default function PasosEstadoPedido({ pasos = pasosPorDefecto, actual = 0, fechas = [], cancelado = false }) {
    return (
        <ol className={`pasos-estado ${cancelado ? 'pasos-estado--cancelado' : ''}`}>
            {pasos.map((paso, i) => {
                const estado = i < actual ? 'hecho' : i === actual && !cancelado ? 'actual' : 'pendiente';
                return (
                    <li
                        key={paso}
                        className={`pasos-estado__paso pasos-estado__paso--${estado}`}
                        aria-current={estado === 'actual' ? 'step' : undefined}
                    >
                        <span className="pasos-estado__punto" aria-hidden="true">
                            {estado === 'hecho' ? <Icono nombre="check" tamanio={14} grosor={2} /> : i + 1}
                        </span>
                        <span className="pasos-estado__texto">
                            {paso}
                            {estado === 'hecho' && <span className="visually-hidden"> (hecho)</span>}
                            {fechas[i] && <small>{fechas[i]}</small>}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}
