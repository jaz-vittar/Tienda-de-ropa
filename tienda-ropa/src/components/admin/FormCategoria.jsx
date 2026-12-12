import { useState } from 'react';
import Campo from '../ui/Campo';
import Interruptor from '../ui/Interruptor';
import { aSlug } from '../../utils/formato';
import '../../styles/admin/productos-categorias.css';

const vacia = { nombre: '', slug: '', padre: '', descripcion: '', activa: true };

// Crear / editar una categoría. Para cambiar de categoría usá key={categoria.id}.
// padres: [{ valor, texto }]   onGuardar(datos)   onEliminar opcional (solo al editar)
export default function FormCategoria({ categoria, padres = [], onGuardar, onEliminar, onCancelar }) {
    const [datos, setDatos] = useState({ ...vacia, ...categoria });
    // Mientras no toquen el slug, se arma solo desde el nombre
    const [slugManual, setSlugManual] = useState(Boolean(categoria?.slug));
    const [error, setError] = useState('');

    const cambiar = (campo) => (e) => {
        const valor = e.target.value;
        setDatos((d) => ({
            ...d,
            [campo]: valor,
            ...(campo === 'nombre' && !slugManual ? { slug: aSlug(valor) } : {}),
        }));
        if (campo === 'nombre') setError('');
    };

    const enviar = (e) => {
        e.preventDefault();
        if (!datos.nombre.trim()) {
            setError('Poné un nombre para la categoría.');
            return;
        }
        onGuardar?.({ ...datos, nombre: datos.nombre.trim(), slug: datos.slug || aSlug(datos.nombre) });
    };

    return (
        <form className="form-categoria" onSubmit={enviar} noValidate>
            <Campo etiqueta="Nombre" value={datos.nombre} onChange={cambiar('nombre')} error={error} />
            <Campo
                etiqueta="URL"
                prefijo="luma.com/"
                value={datos.slug}
                onChange={(e) => { setSlugManual(true); setDatos((d) => ({ ...d, slug: aSlug(e.target.value) })); }}
            />
            <Campo
                etiqueta="Categoría padre"
                tipo="select"
                value={datos.padre}
                onChange={cambiar('padre')}
                opciones={[{ valor: '', texto: 'Ninguna (principal)' }, ...padres]}
            />
            <Campo etiqueta="Descripción" tipo="textarea" value={datos.descripcion} onChange={cambiar('descripcion')} ayuda="Se muestra arriba del listado." />
            <Interruptor
                activo={datos.activa}
                onCambiar={(activa) => setDatos((d) => ({ ...d, activa }))}
                etiqueta="Visible en la tienda"
            />

            <div className="form-categoria__acciones">
                {onEliminar && (
                    <button type="button" className="btn btn--contorno btn--peligro btn--chico" onClick={onEliminar}>
                        Eliminar
                    </button>
                )}
                <div className="form-categoria__derecha">
                    {onCancelar && <button type="button" className="btn btn--contorno btn--chico" onClick={onCancelar}>Cancelar</button>}
                    <button type="submit" className="btn btn--chico">Guardar</button>
                </div>
            </div>
        </form>
    );
}
