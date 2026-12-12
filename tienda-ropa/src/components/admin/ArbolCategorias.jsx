import { useState } from 'react';
import Icono from '../ui/Icono';
import EstadoBadge from '../ui/EstadoBadge';
import '../../styles/admin/productos-categorias.css';

// Categorías con sus subcategorías (un nivel). Se ordenan arrastrando dentro del mismo grupo
// (o con ↑ ↓ sobre el botón de arrastre).
// categorias: [{ id, nombre, cantidad, activa, hijas: [...] }]
// seleccionada: id elegido (se edita al costado).  onSeleccionar(categoria)
// onMover(idPadre | null, desde, hasta)
export default function ArbolCategorias({ categorias, seleccionada, onSeleccionar, onMover }) {
    const [moviendo, setMoviendo] = useState(null); // { padre, indice }

    const conTeclado = (e, padre, indice, total) => {
        const destino = { ArrowUp: indice - 1, ArrowDown: indice + 1 }[e.key];
        if (destino == null || destino < 0 || destino >= total) return;
        e.preventDefault();
        onMover?.(padre, indice, destino);
        const grupo = e.currentTarget.closest('ul');
        requestAnimationFrame(() => grupo?.children[destino]?.querySelector('.arbol__mover')?.focus());
    };

    const fila = (cat, padre, indice, total) => {
        const mismoGrupo = moviendo && moviendo.padre === padre;
        return (
            <li
                key={cat.id}
                onDragOver={(e) => { if (mismoGrupo) { e.preventDefault(); e.stopPropagation(); } }}
                onDrop={(e) => {
                    if (!mismoGrupo) return;
                    e.preventDefault();
                    e.stopPropagation();
                    if (moviendo.indice !== indice) onMover?.(padre, moviendo.indice, indice);
                    setMoviendo(null);
                }}
            >
                <div
                    className={[
                        'arbol__fila',
                        padre ? 'arbol__fila--hija' : '',
                        seleccionada === cat.id ? 'arbol__fila--activa' : '',
                        moviendo?.padre === padre && moviendo.indice === indice ? 'arbol__fila--moviendo' : '',
                    ].join(' ')}
                    draggable
                    onDragStart={(e) => { e.stopPropagation(); setMoviendo({ padre, indice }); e.dataTransfer.effectAllowed = 'move'; }}
                    onDragEnd={() => setMoviendo(null)}
                >
                    <button
                        type="button"
                        className="arbol__mover"
                        onKeyDown={(e) => conTeclado(e, padre, indice, total)}
                        aria-label={`${cat.nombre}, posición ${indice + 1} de ${total}. Arrastrá o usá las flechas para moverla`}
                    >
                        <Icono nombre="arrastrar" tamanio={16} />
                    </button>
                    <button
                        type="button"
                        className="arbol__nombre"
                        onClick={() => onSeleccionar?.(cat)}
                        aria-current={seleccionada === cat.id ? 'true' : undefined}
                    >
                        {cat.nombre}
                    </button>
                    <span className="arbol__cantidad">{cat.cantidad} {cat.cantidad === 1 ? 'producto' : 'productos'}</span>
                    <EstadoBadge estado={cat.activa ? 'Activa' : 'Inactiva'} />
                </div>
                {cat.hijas?.length > 0 && (
                    <ul className="arbol__hijas">
                        {cat.hijas.map((hija, i) => fila(hija, cat.id, i, cat.hijas.length))}
                    </ul>
                )}
            </li>
        );
    };

    return (
        <nav aria-label="Categorías">
            <ul className="arbol">{categorias.map((c, i) => fila(c, null, i, categorias.length))}</ul>
        </nav>
    );
}
