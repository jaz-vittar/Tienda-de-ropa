import { useState } from 'react';
import Icono from '../ui/Icono';
import { mover } from '../../datos/admin';
import '../../styles/admin/contenido-configuracion.css';

// Mensajes de la barra de anuncios de la tienda (rotan arriba de todo).
// Se ordenan arrastrando (o con ↑ ↓ sobre la manija). Abajo, la vista previa de la barra.
// mensajes: [{ id, texto }]   onCambiar(nuevaLista)
export default function EditorAnuncios({ mensajes, onCambiar, maximo = 6 }) {
    const [moviendo, setMoviendo] = useState(null);
    const conTexto = mensajes.filter((m) => m.texto.trim());

    const actualizar = (id, texto) => onCambiar(mensajes.map((m) => (m.id === id ? { ...m, texto } : m)));
    const quitar = (id) => onCambiar(mensajes.filter((m) => m.id !== id));
    const agregar = () => {
        const id = `a-${Date.now()}`;
        onCambiar([...mensajes, { id, texto: '' }]);
        requestAnimationFrame(() => document.getElementById(`anuncio-${id}`)?.focus());
    };

    const conTeclado = (e, i) => {
        const destino = { ArrowUp: i - 1, ArrowDown: i + 1 }[e.key];
        if (destino == null || destino < 0 || destino >= mensajes.length) return;
        e.preventDefault();
        onCambiar(mover(mensajes, i, destino));
        const lista = e.currentTarget.closest('ol');
        requestAnimationFrame(() => lista?.children[destino]?.querySelector('.editor-anuncios__manija')?.focus());
    };

    return (
        <div className="editor-anuncios">
            <ol className="editor-anuncios__lista">
                {mensajes.map((m, i) => (
                    <li
                        key={m.id}
                        className={`editor-anuncios__item ${moviendo === i ? 'editor-anuncios__item--moviendo' : ''}`}
                        draggable
                        onDragStart={(e) => { setMoviendo(i); e.dataTransfer.effectAllowed = 'move'; }}
                        onDragOver={(e) => { if (moviendo !== null) e.preventDefault(); }}
                        onDrop={(e) => { e.preventDefault(); if (moviendo !== null && moviendo !== i) onCambiar(mover(mensajes, moviendo, i)); setMoviendo(null); }}
                        onDragEnd={() => setMoviendo(null)}
                    >
                        <button
                            type="button"
                            className="editor-anuncios__manija"
                            onKeyDown={(e) => conTeclado(e, i)}
                            aria-label={`Mensaje ${i + 1} de ${mensajes.length}. Arrastrá o usá las flechas para moverlo`}
                        >
                            <Icono nombre="arrastrar" tamanio={16} />
                        </button>
                        <input
                            id={`anuncio-${m.id}`}
                            className="input"
                            value={m.texto}
                            onChange={(e) => actualizar(m.id, e.target.value)}
                            aria-label={`Mensaje ${i + 1}`}
                            placeholder="Ej.: Retiro gratis en local"
                            maxLength={60}
                        />
                        <button type="button" className="icono icono--chico icono--peligro" onClick={() => quitar(m.id)} aria-label={`Eliminar mensaje ${i + 1}`}>
                            <Icono nombre="papelera" tamanio={16} />
                        </button>
                    </li>
                ))}
            </ol>

            {mensajes.length < maximo && (
                <button type="button" className="btn btn--contorno btn--chico editor-anuncios__agregar" onClick={agregar}>
                    <Icono nombre="mas" tamanio={14} /> Agregar mensaje
                </button>
            )}

            {/* Cómo se ve la barra en la tienda */}
            <div className="editor-anuncios__vista">
                <span className="visually-hidden">Vista previa: </span>
                <span aria-hidden="true">Vista previa ·</span>
                {conTexto.length
                    ? conTexto.map((m, i) => (
                        <span key={m.id}>
                            {i > 0 && <span className="editor-anuncios__separador" aria-hidden="true">✦</span>}
                            {m.texto}
                        </span>
                    ))
                    : <span>Sin mensajes: la barra no se muestra</span>}
            </div>
        </div>
    );
}
