import ImagenProducto from '../ui/ImagenProducto';
import Avatar from '../ui/Avatar';
import Icono from '../ui/Icono';
import '../../styles/admin/tablas.css';

// Foto + nombre + detalle (SKU, color...)
export function CeldaProducto({ imagen, nombre, detalle }) {
    return (
        <div className="celda-producto">
            <ImagenProducto src={imagen} />
            <div>
                <p className="celda__principal">{nombre}</p>
                {detalle && <p className="celda__secundario">{detalle}</p>}
            </div>
        </div>
    );
}

// Avatar con iniciales + nombre + mail
export function CeldaPersona({ nombre, detalle, tono }) {
    return (
        <div className="celda-persona">
            <Avatar nombre={nombre} tamanio="sm" tono={tono} />
            <div>
                <p className="celda__principal">{nombre}</p>
                {detalle && <p className="celda__secundario">{detalle}</p>}
            </div>
        </div>
    );
}

// Íconos de editar / ver / eliminar al final de la fila
export function CeldaAcciones({ onVer, onEditar, onEliminar, nombre = 'elemento' }) {
    // stopPropagation: que no se dispare el click de la fila
    const accion = (fn) => (e) => { e.stopPropagation(); fn(); };
    return (
        <div className="celda-acciones">
            {onVer && (
                <button type="button" className="icono icono--chico" onClick={accion(onVer)} aria-label={`Ver ${nombre}`}>
                    <Icono nombre="ojo" tamanio={16} />
                </button>
            )}
            {onEditar && (
                <button type="button" className="icono icono--chico" onClick={accion(onEditar)} aria-label={`Editar ${nombre}`}>
                    <Icono nombre="editar" tamanio={16} />
                </button>
            )}
            {onEliminar && (
                <button type="button" className="icono icono--chico icono--peligro" onClick={accion(onEliminar)} aria-label={`Eliminar ${nombre}`}>
                    <Icono nombre="papelera" tamanio={16} />
                </button>
            )}
        </div>
    );
}
