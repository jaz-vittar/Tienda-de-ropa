import Icono from '../ui/Icono';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/tienda/bolsa.css';

// "Te faltan $ X para el envío gratis" / "¡Tenés envío gratis!" + barra
export default function BarraEnvioGratis({ subtotal, minimo }) {
    const falta = Math.max(minimo - subtotal, 0);
    const progreso = Math.min(subtotal / minimo, 1);

    return (
        <div className="envio-gratis">
            <p className="envio-gratis__texto">
                <Icono nombre="camion" tamanio={18} />
                {falta === 0
                    ? '¡Tenés envío gratis!'
                    : <span>Te faltan <strong>{formatoPrecio(falta)}</strong> para el envío gratis</span>}
            </p>
            <div
                className="envio-gratis__barra"
                role="progressbar"
                aria-label="Progreso hacia el envío gratis"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progreso * 100)}
            >
                <span style={{ transform: `scaleX(${progreso})` }} />
            </div>
        </div>
    );
}
