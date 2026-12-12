import Icono from '../ui/Icono';
import Cantidad from '../ui/Cantidad';
import ImagenProducto from '../ui/ImagenProducto';
import Precio from './Precio';
import '../../styles/tienda/bolsa.css';

// item: { id, nombre, color, talle, precio, precioOferta, cantidad, stock, imagen }
export default function ItemBolsa({ item, onCambiarCantidad, onEliminar, avisoDesde = 3 }) {
    const { nombre, color, talle, precio, precioOferta, cantidad, stock, imagen } = item;

    return (
        <article className="item-bolsa">
            <ImagenProducto src={imagen} alt={nombre} className="item-bolsa__foto" />
            <div className="item-bolsa__datos">
                <div className="item-bolsa__fila">
                    <h3 className="item-bolsa__nombre etiqueta">{nombre}</h3>
                    <Precio precio={precio} oferta={precioOferta} className="item-bolsa__precio" />
                </div>
                <p className="item-bolsa__variante">{color} · Talle {talle}</p>
                {stock != null && stock <= avisoDesde && (
                    <span className="badge estado estado--crema item-bolsa__ultimas">
                        {stock === 1 ? 'Última unidad' : `Últimas ${stock} unidades`}
                    </span>
                )}
                <div className="item-bolsa__acciones">
                    <Cantidad valor={cantidad} min={1} max={stock ?? Infinity} onCambiar={onCambiarCantidad} etiqueta={`Cantidad de ${nombre}`} />
                    <button type="button" className="item-bolsa__eliminar" onClick={onEliminar} aria-label={`Eliminar ${nombre}`}>
                        <Icono nombre="papelera" tamanio={15} />
                        Eliminar
                    </button>
                </div>
            </div>
        </article>
    );
}
