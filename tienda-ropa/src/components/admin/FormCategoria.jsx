import { useId, useState } from 'react';
import Campo from '../ui/Campo';
import Icono from '../ui/Icono';
import ImagenProducto from '../ui/ImagenProducto';
import { aSlug } from '../../utils/formato';
import '../../styles/admin/productos-categorias.css';

const vacia = { nombre: '', slug: '', padre: '', descripcion: '', activa: true, imagen: null, cantidad: 0 };

// Crear / editar una categoría. Para cambiar de categoría usá key={categoria.id}.
// padres: [{ valor, texto }]   onGuardar(datos)   onActivar(activa)   onEliminar (solo si no tiene productos)
// slugsUsados: URLs de las otras categorías (no se pueden repetir)
export default function FormCategoria({ categoria, padres = [], slugsUsados = [], onGuardar, onActivar, onEliminar }) {
    const idImagen = useId();
    const [datos, setDatos] = useState({ ...vacia, ...categoria });
    // Mientras no toquen la URL, se arma sola desde el nombre
    const [slugManual, setSlugManual] = useState(Boolean(categoria?.slug));
    const [errores, setErrores] = useState({});
    const esNueva = !categoria?.id;

    const cambiar = (campo, valor) => {
        setDatos((d) => ({
            ...d,
            [campo]: valor,
            ...(campo === 'nombre' && !slugManual ? { slug: aSlug(valor) } : {}),
        }));
        setErrores((e) => ({ ...e, [campo]: undefined, ...(campo === 'nombre' ? { slug: undefined } : {}) }));
    };

    const enviar = (e) => {
        e.preventDefault();
        const slug = datos.slug || aSlug(datos.nombre);
        const encontrados = {};
        if (!datos.nombre.trim()) encontrados.nombre = 'Poné un nombre para la categoría.';
        if (slug && slugsUsados.includes(slug)) encontrados.slug = 'Ya hay otra categoría con esta URL.';
        setErrores(encontrados);
        if (Object.keys(encontrados).length) return;
        onGuardar?.({ ...datos, nombre: datos.nombre.trim(), slug });
    };

    const cambiarImagen = (e) => {
        const archivo = e.target.files?.[0];
        if (archivo) cambiar('imagen', URL.createObjectURL(archivo));
        e.target.value = '';
    };

    return (
        <form className="form-categoria" onSubmit={enviar} noValidate>
            <h2 className="seccion-admin__titulo">{esNueva ? 'Nueva categoría' : `Editar · ${categoria.nombre}`}</h2>

            <Campo etiqueta="Nombre" value={datos.nombre} onChange={(e) => cambiar('nombre', e.target.value)} error={errores.nombre} />
            <Campo
                etiqueta="URL"
                prefijo="hibia.com.ar/"
                value={datos.slug}
                error={errores.slug}
                onChange={(e) => { setSlugManual(true); cambiar('slug', aSlug(e.target.value)); }}
            />
            <Campo
                etiqueta="Categoría padre"
                tipo="select"
                value={datos.padre}
                onChange={(e) => cambiar('padre', e.target.value)}
                opciones={[{ valor: '', texto: 'Ninguna (principal)' }, ...padres]}
                disabled={categoria?.hijas?.length > 0}
                ayuda={categoria?.hijas?.length > 0 ? 'Tiene subcategorías: queda como principal.' : undefined}
            />
            <Campo etiqueta="Descripción" tipo="textarea" rows={3} value={datos.descripcion} onChange={(e) => cambiar('descripcion', e.target.value)} />

            <div className="form-categoria__imagen">
                <div className="form-categoria__miniatura">
                    {datos.imagen ? <img src={datos.imagen} alt="" /> : <ImagenProducto proporcion="3 / 4" />}
                </div>
                <label htmlFor={idImagen} className="btn btn--contorno btn--chico">
                    <Icono nombre="subir" tamanio={14} /> {datos.imagen ? 'Cambiar imagen' : 'Subir imagen'}
                </label>
                <input id={idImagen} type="file" accept="image/*" className="visually-hidden" onChange={cambiarImagen} />
            </div>

            <div className="form-categoria__acciones">
                <button type="submit" className="btn">{esNueva ? 'Crear' : 'Guardar'}</button>
                {!esNueva && (
                    <button type="button" className="btn btn--contorno form-categoria__desactivar" onClick={() => onActivar?.(!categoria.activa)}>
                        {categoria.activa ? 'Desactivar' : 'Activar'}
                    </button>
                )}
                {!esNueva && onEliminar && (
                    <button type="button" className="btn btn--contorno form-categoria__desactivar" onClick={onEliminar}>
                        Eliminar
                    </button>
                )}
            </div>
            {!esNueva && !onEliminar && (
                <p className="form-categoria__nota">No se puede borrar una categoría con productos: primero hay que moverlos.</p>
            )}
        </form>
    );
}
