import Icono from '../ui/Icono';
import EstadoBadge from '../ui/EstadoBadge';
import '../../styles/admin/contenido-configuracion.css';

// Local para retiro en Configuración: pin, nombre, "dirección · horario", estado y editar.
// local: { nombre, direccion, horario, activo }
export default function ItemLocal({ local, onEditar }) {
    const { nombre, direccion, horario, activo } = local;

    return (
        <article className={`item-local ${activo ? '' : 'item-local--inactivo'}`}>
            <Icono nombre="pin" tamanio={20} className="item-local__icono" />
            <div className="item-local__info">
                <h3 className="item-local__nombre">{nombre}</h3>
                <p>{[direccion, horario].filter(Boolean).join(' · ')}</p>
            </div>
            <EstadoBadge estado={activo ? 'Activo' : 'Inactivo'} />
            <button type="button" className="icono icono--chico" onClick={onEditar} aria-label={`Editar local ${nombre}`}>
                <Icono nombre="editar" tamanio={16} />
            </button>
        </article>
    );
}
