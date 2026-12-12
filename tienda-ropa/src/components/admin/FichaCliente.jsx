import Avatar from '../ui/Avatar';
import Icono from '../ui/Icono';
import EstadoBadge from '../ui/EstadoBadge';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/admin/clientes-cupones-devoluciones.css';

// Cabecera del detalle de cliente: datos de contacto + números clave.
// cliente: { nombre, email, telefono, ciudad, desde, pedidos, totalGastado, ultimaCompra, etiquetas: ['VIP'] }
export default function FichaCliente({ cliente, children }) {
    const { nombre, email, telefono, ciudad, desde, pedidos = 0, totalGastado = 0, ultimaCompra, etiquetas = [] } = cliente;
    const ticket = pedidos > 0 ? totalGastado / pedidos : 0;

    return (
        <section className="ficha-cliente">
            <div className="ficha-cliente__persona">
                <Avatar nombre={nombre} tamanio="lg" />
                <div>
                    <div className="ficha-cliente__nombre">
                        <h2>{nombre}</h2>
                        {etiquetas.map((e) => <EstadoBadge key={e} estado={e} tono="velvet" />)}
                    </div>
                    {desde && <p className="texto-suave">Cliente desde {desde}</p>}
                    <ul className="ficha-cliente__contacto">
                        {email && <li><Icono nombre="mail" tamanio={16} /><a href={`mailto:${email}`} className="link-texto">{email}</a></li>}
                        {telefono && <li><Icono nombre="chat" tamanio={16} />{telefono}</li>}
                        {ciudad && <li><Icono nombre="pin" tamanio={16} />{ciudad}</li>}
                    </ul>
                </div>
                {children && <div className="ficha-cliente__acciones">{children}</div>}
            </div>

            <dl className="ficha-cliente__numeros">
                <div><dt className="etiqueta">Pedidos</dt><dd>{pedidos}</dd></div>
                <div><dt className="etiqueta">Total gastado</dt><dd>{formatoPrecio(totalGastado)}</dd></div>
                <div><dt className="etiqueta">Ticket promedio</dt><dd>{formatoPrecio(ticket)}</dd></div>
                <div><dt className="etiqueta">Última compra</dt><dd>{ultimaCompra ?? '—'}</dd></div>
            </dl>
        </section>
    );
}
