import Icono from './Icono';
import '../../styles/ui/navegacion.css';

// 1 … 4 5 6 … 12  (con pocas páginas se muestran todas)
function armarRango(pagina, total) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const visibles = [...new Set([1, pagina - 1, pagina, pagina + 1, total])]
        .filter((n) => n >= 1 && n <= total)
        .sort((a, b) => a - b);
    const rango = [];
    visibles.forEach((n, i) => {
        if (i > 0 && n - visibles[i - 1] > 1) rango.push(`salto-${n}`);
        rango.push(n);
    });
    return rango;
}

export default function Paginacion({ pagina, total, onCambiar }) {
    if (total <= 1) return null;

    return (
        <nav className="paginacion" aria-label="Paginación">
            <button type="button" className="paginacion__item" onClick={() => onCambiar(pagina - 1)} disabled={pagina === 1} aria-label="Página anterior">
                <Icono nombre="chevronIzq" tamanio={14} />
            </button>
            {armarRango(pagina, total).map((n) =>
                typeof n === 'string' ? (
                    <span key={n} className="paginacion__salto" aria-hidden="true">…</span>
                ) : (
                    <button
                        key={n}
                        type="button"
                        className={`paginacion__item ${n === pagina ? 'activa' : ''}`}
                        aria-current={n === pagina ? 'page' : undefined}
                        onClick={() => onCambiar(n)}
                    >
                        {n}
                    </button>
                ),
            )}
            <button type="button" className="paginacion__item" onClick={() => onCambiar(pagina + 1)} disabled={pagina === total} aria-label="Página siguiente">
                <Icono nombre="chevronDer" tamanio={14} />
            </button>
        </nav>
    );
}
