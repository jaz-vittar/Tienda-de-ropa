import '../../styles/ui/formularios.css';

// Toggle verde: "Activo en la tienda", visibilidad de banners, estado de productos
export default function Interruptor({ activo, onCambiar, etiqueta, ocultarEtiqueta = false, disabled = false }) {
    return (
        <label className="interruptor">
            <input
                type="checkbox"
                role="switch"
                checked={activo}
                disabled={disabled}
                onChange={(e) => onCambiar?.(e.target.checked)}
            />
            <span className="interruptor__pista" aria-hidden="true" />
            {etiqueta && <span className={ocultarEtiqueta ? 'visually-hidden' : 'interruptor__texto'}>{etiqueta}</span>}
        </label>
    );
}
