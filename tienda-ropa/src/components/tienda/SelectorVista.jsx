import '../../styles/tienda/listado-productos.css';

// "Vista 2 · 3 · 4": cuántas columnas tiene la grilla (cambiá --columnas en .grilla-productos)
export default function SelectorVista({ valor, onCambiar, opciones = [2, 3, 4] }) {
    return (
        <div className="selector-vista">
            <p className="etiqueta">Vista</p>
            <div role="group" aria-label="Columnas de la grilla">
                {opciones.map((n) => (
                    <button
                        key={n}
                        type="button"
                        className={n === valor ? 'activa' : ''}
                        aria-pressed={n === valor}
                        aria-label={`${n} columnas`}
                        onClick={() => onCambiar(n)}
                    >
                        {n}
                    </button>
                ))}
            </div>
        </div>
    );
}
