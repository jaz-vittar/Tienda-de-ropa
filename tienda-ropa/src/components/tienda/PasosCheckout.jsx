import Icono from '../ui/Icono';
import '../../styles/tienda/checkout.css';

const pasosPorDefecto = ['Datos', 'Entrega', 'Pago', 'Confirmación'];

// actual: índice del paso en curso (0 = Datos)
export default function PasosCheckout({ actual, pasos = pasosPorDefecto }) {
    return (
        <ol className="pasos-checkout">
            {pasos.map((paso, i) => {
                const estado = i < actual ? 'hecho' : i === actual ? 'actual' : 'pendiente';
                return (
                    <li key={paso} className={`pasos-checkout__paso pasos-checkout__paso--${estado}`} aria-current={i === actual ? 'step' : undefined}>
                        <span className="pasos-checkout__numero">
                            {estado === 'hecho' ? <Icono nombre="check" tamanio={16} /> : i + 1}
                        </span>
                        <span className="pasos-checkout__nombre etiqueta">{paso}</span>
                    </li>
                );
            })}
        </ol>
    );
}
