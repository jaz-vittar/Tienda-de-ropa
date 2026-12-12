import Icono from './Icono';
import '../../styles/ui/avisos-y-badges.css';

const iconos = { exito: 'check', error: 'cerrar', alerta: 'campana', info: 'camion' };

// Franja de aviso: exito | error | alerta | info
export default function Aviso({ tipo = 'info', icono, onCerrar, children }) {
    return (
        <div className={`aviso aviso--${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
            <Icono nombre={icono ?? iconos[tipo]} tamanio={16} />
            <p className="aviso__texto">{children}</p>
            {onCerrar && (
                <button type="button" className="aviso__cerrar" onClick={onCerrar} aria-label="Cerrar aviso">
                    <Icono nombre="cerrar" tamanio={16} />
                </button>
            )}
        </div>
    );
}
