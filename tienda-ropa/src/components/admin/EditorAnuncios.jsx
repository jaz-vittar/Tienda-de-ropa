import { useId, useState } from 'react';
import Icono from '../ui/Icono';
import Interruptor from '../ui/Interruptor';
import '../../styles/admin/contenido-configuracion.css';

// Mensajes de la barra de anuncios de la tienda.
// mensajes: [{ id, texto, activo }]   onCambiar(nuevaLista)
export default function EditorAnuncios({ mensajes, onCambiar, maximo = 5 }) {
    const [nuevo, setNuevo] = useState('');
    const id = useId();
    const activos = mensajes.filter((m) => m.activo);

    const actualizar = (mid, cambios) => onCambiar(mensajes.map((m) => (m.id === mid ? { ...m, ...cambios } : m)));
    const quitar = (mid) => onCambiar(mensajes.filter((m) => m.id !== mid));
    const mover = (indice, paso) => {
        const lista = [...mensajes];
        const [item] = lista.splice(indice, 1);
        lista.splice(indice + paso, 0, item);
        onCambiar(lista);
    };

    const agregar = (e) => {
        e.preventDefault();
        const texto = nuevo.trim();
        if (!texto) return;
        onCambiar([...mensajes, { id: crypto.randomUUID(), texto, activo: true }]);
        setNuevo('');
    };

    return (
        <div className="editor-anuncios">
            {/* Vista previa de cómo se ve la barra */}
            <div className="editor-anuncios__vista" aria-label="Vista previa">
                {activos.length > 0
                    ? activos.map((m, i) => (
                        <span key={m.id}>
                            {i > 0 && <span aria-hidden="true">✦</span>}
                            {m.texto}
                        </span>
                    ))
                    : <span className="editor-anuncios__vacia">La barra no se muestra si no hay mensajes activos</span>}
            </div>

            <ol className="editor-anuncios__lista">
                {mensajes.map((m, i) => (
                    <li key={m.id} className="editor-anuncios__item">
                        <div className="editor-anuncios__orden">
                            <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label="Subir mensaje">
                                <Icono nombre="chevronIzq" tamanio={14} className="editor-anuncios__arriba" />
                            </button>
                            <button type="button" onClick={() => mover(i, 1)} disabled={i === mensajes.length - 1} aria-label="Bajar mensaje">
                                <Icono nombre="chevronDer" tamanio={14} className="editor-anuncios__abajo" />
                            </button>
                        </div>
                        <input
                            className="input input--chico"
                            value={m.texto}
                            onChange={(e) => actualizar(m.id, { texto: e.target.value })}
                            aria-label={`Mensaje ${i + 1}`}
                            maxLength={80}
                        />
                        <Interruptor
                            activo={m.activo}
                            onCambiar={(activo) => actualizar(m.id, { activo })}
                            etiqueta={`Mostrar mensaje ${i + 1}`}
                            ocultarEtiqueta
                        />
                        <button type="button" className="icono icono--chico icono--peligro" onClick={() => quitar(m.id)} aria-label={`Eliminar mensaje ${i + 1}`}>
                            <Icono nombre="papelera" tamanio={16} />
                        </button>
                    </li>
                ))}
            </ol>

            {mensajes.length < maximo && (
                <form className="editor-anuncios__nuevo" onSubmit={agregar}>
                    <label htmlFor={id} className="visually-hidden">Nuevo mensaje</label>
                    <input
                        id={id}
                        className="input input--chico"
                        value={nuevo}
                        onChange={(e) => setNuevo(e.target.value)}
                        placeholder="Ej: Envío gratis desde $ 150.000"
                        maxLength={80}
                    />
                    <button type="submit" className="btn btn--contorno btn--chico" disabled={!nuevo.trim()}>
                        <Icono nombre="mas" tamanio={16} /> Agregar
                    </button>
                </form>
            )}
        </div>
    );
}
