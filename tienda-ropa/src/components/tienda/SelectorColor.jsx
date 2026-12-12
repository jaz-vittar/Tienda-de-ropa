import '../../styles/tienda/detalle-producto.css';

// colores: [{ nombre: 'Marfil', hex: '#F3EEE3' }]   forma: 'cuadrado' (desktop) | 'circulo' (mobile)
export default function SelectorColor({ colores, valor, onCambiar, forma = 'cuadrado' }) {
    return (
        <fieldset className="selector-color">
            <legend className="etiqueta">
                Color <span className="selector-color__nombre">· {valor}</span>
            </legend>
            <div className="selector-color__opciones">
                {colores.map((color) => (
                    <button
                        key={color.nombre}
                        type="button"
                        className={`selector-color__muestra selector-color__muestra--${forma} ${color.nombre === valor ? 'activa' : ''}`}
                        style={{ '--muestra': color.hex }}
                        aria-label={color.nombre}
                        aria-pressed={color.nombre === valor}
                        onClick={() => onCambiar(color.nombre)}
                    />
                ))}
            </div>
        </fieldset>
    );
}
