import Icono from './Icono';
import '../../styles/ui/formularios.css';

// − 1 +   variante: 'pill' (bolsa), 'caja' (guía), 'plano' (celdas de stock del panel)
export default function Cantidad({ valor, onCambiar, min = 0, max = Infinity, variante = 'pill', etiqueta = 'Cantidad' }) {
    return (
        <div className={`cantidad cantidad--${variante}`} role="group" aria-label={etiqueta}>
            <button type="button" onClick={() => onCambiar?.(valor - 1)} disabled={valor <= min} aria-label="Restar uno">
                <Icono nombre="menos" tamanio={14} />
            </button>
            <output aria-live="polite">{valor}</output>
            <button type="button" onClick={() => onCambiar?.(valor + 1)} disabled={valor >= max} aria-label="Sumar uno">
                <Icono nombre="mas" tamanio={14} />
            </button>
        </div>
    );
}
