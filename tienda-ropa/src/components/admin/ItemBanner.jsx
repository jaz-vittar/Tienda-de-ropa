import Icono from '../ui/Icono';
import Interruptor from '../ui/Interruptor';
import EstadoBadge from '../ui/EstadoBadge';
import '../../styles/admin/contenido-configuracion.css';

// Banner del inicio en la lista de Contenido.
// banner: { titulo, imagen, ubicacion: 'Slider principal', link, visible, programado: 'Desde 20/12' }
// La manija de arrastre es solo visual: el orden lo maneja la página (dragHandleProps opcional).
export default function ItemBanner({ banner, onCambiarVisible, onEditar, onEliminar, dragHandleProps }) {
    const { titulo, imagen, ubicacion, link, visible, programado } = banner;

    return (
        <article className={`item-banner ${visible ? '' : 'item-banner--oculto'}`}>
            <span className="item-banner__manija" aria-hidden="true" {...dragHandleProps}>
                <Icono nombre="arrastrar" tamanio={16} />
            </span>
            <div className="item-banner__imagen">
                {imagen ? <img src={imagen} alt="" /> : <Icono nombre="imagen" />}
            </div>
            <div className="item-banner__info">
                <h3>{titulo}</h3>
                <p>
                    {ubicacion}
                    {link && <> · <span className="item-banner__link">{link}</span></>}
                </p>
                {programado && <EstadoBadge estado={programado} tono="info" />}
            </div>
            <div className="item-banner__acciones">
                {onCambiarVisible && (
                    <Interruptor activo={visible} onCambiar={onCambiarVisible} etiqueta={visible ? 'Visible' : 'Oculto'} />
                )}
                {onEditar && (
                    <button type="button" className="icono icono--chico" onClick={onEditar} aria-label={`Editar ${titulo}`}>
                        <Icono nombre="editar" tamanio={16} />
                    </button>
                )}
                {onEliminar && (
                    <button type="button" className="icono icono--chico icono--peligro" onClick={onEliminar} aria-label={`Eliminar ${titulo}`}>
                        <Icono nombre="papelera" tamanio={16} />
                    </button>
                )}
            </div>
        </article>
    );
}
