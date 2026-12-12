import ImagenProducto from '../ui/ImagenProducto';
import EstadoBadge from '../ui/EstadoBadge';
import '../../styles/admin/dashboard.css';

// "Más vendidos" y "Stock bajo" del dashboard.
// items: [{ id, nombre, detalle, imagen, valor: '42 u.' }] o con badge: { texto: '0 u.', tono: 'error' }
// alerta: borde crema (stock bajo).  accion: botón al pie
export default function ListaProductosResumen({ titulo, items, alerta = false, accion }) {
    return (
        <section className={`lista-resumen ${alerta ? 'lista-resumen--alerta' : ''}`}>
            <h2 className="lista-resumen__titulo">{titulo}</h2>
            <ul>
                {items.map((item) => (
                    <li key={item.id} className="lista-resumen__item">
                        <ImagenProducto src={item.imagen} />
                        <div>
                            <p className="lista-resumen__nombre">{item.nombre}</p>
                            {item.detalle && <p className="lista-resumen__detalle">{item.detalle}</p>}
                        </div>
                        {item.badge
                            ? <EstadoBadge estado={item.badge.texto} tono={item.badge.tono} />
                            : <p className="lista-resumen__valor">{item.valor}</p>}
                    </li>
                ))}
            </ul>
            {accion}
        </section>
    );
}
