import '../../styles/tienda/detalle-producto.css';

// talles: [{ talle: 'XS', stock: 4 }]  (stock 0 = tachado)
export default function SelectorTalle({ talles, valor, onCambiar, onGuiaTalles, avisoDesde = 3 }) {
    const elegido = talles.find((t) => t.talle === valor);
    const pocas = elegido && elegido.stock <= avisoDesde;
    let aviso = 'Elegí tu talle';
    if (elegido) aviso = pocas ? `¡Quedan ${elegido.stock} ${elegido.stock === 1 ? 'unidad' : 'unidades'}!` : '';

    return (
        <fieldset className="selector-talle">
            <legend className="etiqueta">Talle</legend>
            {onGuiaTalles && (
                <button type="button" className="selector-talle__guia link-texto" onClick={onGuiaTalles}>Guía de talles</button>
            )}
            <div className="talles" style={{ gridTemplateColumns: `repeat(${talles.length}, minmax(0, 1fr))` }}>
                {talles.map((t) => (
                    <button
                        key={t.talle}
                        type="button"
                        className={`talle ${t.talle === valor ? 'talle--elegido' : ''}`}
                        disabled={t.stock === 0}
                        aria-pressed={t.talle === valor}
                        aria-label={t.stock === 0 ? `${t.talle}, sin stock` : t.talle}
                        onClick={() => onCambiar(t.talle)}
                    >
                        {t.talle}
                    </button>
                ))}
            </div>
            <p className={`selector-talle__aviso ${pocas ? 'selector-talle__aviso--pocas' : ''}`} aria-live="polite">{aviso}</p>
        </fieldset>
    );
}
