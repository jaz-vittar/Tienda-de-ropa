import Icono from '../ui/Icono';
import Interruptor from '../ui/Interruptor';
import EstadoBadge from '../ui/EstadoBadge';
import ImagenProducto from '../ui/ImagenProducto';
import '../../styles/admin/contenido-configuracion.css';

const diaMes = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

// Banner del slider del inicio: manija, número, foto, título, botón → link, vigencia, estado,
// interruptor de visible y editar.
// banner: { titulo, boton, link, desde, hasta, visible, imagen }   estado: Visible | Programado | Vencido | Oculto
// manija: props del botón de arrastre (los pone la página)
export default function ItemBanner({ banner, numero, estado, onCambiarVisible, onEditar, manija }) {
    const { titulo, boton, link, desde, hasta, visible, imagen } = banner;

    return (
        <article className={`item-banner ${visible ? '' : 'item-banner--oculto'}`} aria-label={`Banner ${numero}: ${titulo}`}>
            <button type="button" className="item-banner__manija" {...manija}>
                <Icono nombre="arrastrar" tamanio={16} />
            </button>
            <span className="item-banner__numero" aria-hidden="true">{numero}</span>
            <div className="item-banner__imagen">
                {imagen ? <img src={imagen} alt="" /> : <ImagenProducto proporcion="16 / 9" />}
            </div>
            <div className="item-banner__info">
                <h3>{titulo}</h3>
                <p>{boton} → {link}</p>
                <p className="item-banner__vigencia">Vigencia {diaMes(desde)} — {diaMes(hasta)}</p>
            </div>
            <div className="item-banner__acciones">
                <EstadoBadge estado={estado} />
                <Interruptor activo={visible} onCambiar={onCambiarVisible} etiqueta={`Mostrar ${titulo} en el inicio`} ocultarEtiqueta />
                <button type="button" className="icono icono--chico" onClick={onEditar} aria-label={`Editar ${titulo}`}>
                    <Icono nombre="editar" tamanio={16} />
                </button>
            </div>
        </article>
    );
}
