import Icono from '../ui/Icono';
import Interruptor from '../ui/Interruptor';
import '../../styles/admin/contenido-configuracion.css';

// Local / punto de retiro en Configuración.
// local: { nombre, direccion, horario, telefono, retiro: true, activo: true }
export default function ItemLocal({ local, onCambiarActivo, onEditar, onEliminar }) {
    const { nombre, direccion, horario, telefono, retiro, activo } = local;

    return (
        <article className={`item-local ${activo ? '' : 'item-local--inactivo'}`}>
            <span className="item-local__icono" aria-hidden="true">
                <Icono nombre="local" />
            </span>
            <div className="item-local__info">
                <h3 className="item-local__nombre">
                    {nombre}
                    {retiro && <span className="item-local__retiro">Retiro en local</span>}
                </h3>
                <p>{direccion}</p>
                {(horario || telefono) && (
                    <p className="item-local__extra">{[horario, telefono].filter(Boolean).join(' · ')}</p>
                )}
            </div>
            <div className="item-local__acciones">
                {onCambiarActivo && (
                    <Interruptor activo={activo} onCambiar={onCambiarActivo} etiqueta={`${nombre} activo`} ocultarEtiqueta />
                )}
                {onEditar && (
                    <button type="button" className="icono icono--chico" onClick={onEditar} aria-label={`Editar ${nombre}`}>
                        <Icono nombre="editar" tamanio={16} />
                    </button>
                )}
                {onEliminar && (
                    <button type="button" className="icono icono--chico icono--peligro" onClick={onEliminar} aria-label={`Eliminar ${nombre}`}>
                        <Icono nombre="papelera" tamanio={16} />
                    </button>
                )}
            </div>
        </article>
    );
}
