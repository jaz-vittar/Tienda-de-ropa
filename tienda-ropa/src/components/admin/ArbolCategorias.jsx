import { useState } from 'react';
import Icono from '../ui/Icono';
import '../../styles/admin/productos-categorias.css';

// Categorías con subcategorías desplegables.
// categorias: [{ id, nombre, cantidad, activa, hijas: [...] }]
// seleccionada: id elegido (se edita al costado).  onSeleccionar(categoria)
export default function ArbolCategorias({ categorias, seleccionada, onSeleccionar }) {
    // Arrancan abiertas las de primer nivel
    const [abiertas, setAbiertas] = useState(() => new Set(categorias.map((c) => c.id)));

    const alternar = (id) => {
        setAbiertas((prev) => {
            const nuevo = new Set(prev);
            if (nuevo.has(id)) nuevo.delete(id);
            else nuevo.add(id);
            return nuevo;
        });
    };

    const rama = (lista, nivel) => (
        <ul className={nivel === 0 ? 'arbol' : 'arbol__hijas'}>
            {lista.map((cat) => {
                const tieneHijas = cat.hijas?.length > 0;
                const abierta = abiertas.has(cat.id);
                return (
                    <li key={cat.id}>
                        <div className={`arbol__fila ${seleccionada === cat.id ? 'arbol__fila--activa' : ''} ${cat.activa === false ? 'arbol__fila--inactiva' : ''}`}>
                            {tieneHijas ? (
                                <button
                                    type="button"
                                    className="arbol__flecha"
                                    onClick={() => alternar(cat.id)}
                                    aria-expanded={abierta}
                                    aria-label={`${abierta ? 'Cerrar' : 'Abrir'} ${cat.nombre}`}
                                >
                                    <Icono nombre={abierta ? 'chevronAbajo' : 'chevronDer'} tamanio={14} />
                                </button>
                            ) : (
                                <span className="arbol__flecha" aria-hidden="true" />
                            )}
                            <button
                                type="button"
                                className="arbol__nombre"
                                onClick={() => onSeleccionar?.(cat)}
                                aria-current={seleccionada === cat.id ? 'true' : undefined}
                            >
                                <span className={nivel === 0 ? 'arbol__titulo' : ''}>{cat.nombre}</span>
                                {cat.activa === false && <span className="arbol__oculta">Oculta</span>}
                                {cat.cantidad != null && <span className="arbol__cantidad">{cat.cantidad}</span>}
                            </button>
                        </div>
                        {tieneHijas && abierta && rama(cat.hijas, nivel + 1)}
                    </li>
                );
            })}
        </ul>
    );

    return <nav aria-label="Categorías">{rama(categorias, 0)}</nav>;
}
