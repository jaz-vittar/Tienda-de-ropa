import Icono from '../ui/Icono';
import '../../styles/admin/pedidos.css';

const pasosPorDefecto = ['Pendiente de pago', 'Pagado', 'En preparación', 'Enviado', 'Entregado'];

// Línea de estados del pedido. Los pasos hechos llevan check; el actual, velvet.
// actual: índice del paso actual.  fechas: ['12/12 10:30', ...] opcional por paso.
// onCambiar(indice): si se pasa, cada paso es un botón para mover el pedido.
export default function PasosEstadoPedido({ pasos = pasosPorDefecto, actual = 0, fechas = [], onCambiar }) {
    return (
        <ol className="pasos-estado">
            {pasos.map((paso, i) => {
                const estado = i < actual ? 'hecho' : i === actual ? 'actual' : 'pendiente';
                const contenido = (
                    <>
                        <span className="pasos-estado__punto" aria-hidden="true">
                            {estado === 'hecho' ? <Icono nombre="check" tamanio={14} grosor={2} /> : i + 1}
                        </span>
                        <span className="pasos-estado__texto">
                            {paso}
                            {fechas[i] && <small>{fechas[i]}</small>}
                        </span>
                    </>
                );
                return (
                    <li
                        key={paso}
                        className={`pasos-estado__paso pasos-estado__paso--${estado}`}
                        aria-current={estado === 'actual' ? 'step' : undefined}
                    >
                        {onCambiar ? (
                            <button type="button" onClick={() => onCambiar(i)}>{contenido}</button>
                        ) : contenido}
                    </li>
                );
            })}
        </ol>
    );
}
