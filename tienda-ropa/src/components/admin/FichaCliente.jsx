import { Link } from 'react-router-dom';
import Avatar from '../ui/Avatar';
import Icono from '../ui/Icono';
import Casilla from '../ui/Casilla';
import EstadoBadge from '../ui/EstadoBadge';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/admin/clientes-cupones-devoluciones.css';

// Panel lateral de una clienta: contacto, números, direcciones, últimos pedidos y newsletter.
// cliente: { nombre, alta: '03/2025', email, telefono, dni, compras, totalGastado, direcciones: [], newsletter }
// pedidos: [{ numero, total, estado }] (los más nuevos primero)   onNewsletter(suscripta)
export default function FichaCliente({ cliente, pedidos = [], onNewsletter }) {
    const { nombre, alta, email, telefono, dni, compras = 0, totalGastado = 0, direcciones = [], newsletter } = cliente;

    return (
        <section className="ficha-cliente" aria-labelledby="ficha-cliente-nombre">
            <div className="ficha-cliente__persona">
                <Avatar nombre={nombre} tamanio="lg" tono="velvet" />
                <div>
                    <h2 id="ficha-cliente-nombre" className="ficha-cliente__nombre">{nombre}</h2>
                    {alta && <p className="ficha-cliente__desde">Clienta desde {alta}</p>}
                </div>
            </div>

            <ul className="ficha-cliente__contacto">
                <li>
                    <Icono nombre="mail" tamanio={16} />
                    <a href={`mailto:${email}`}>{email}</a>
                </li>
                {telefono && (
                    <li>
                        <Icono nombre="chat" tamanio={16} />
                        <a href={`https://wa.me/549${telefono.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">{telefono}</a>
                    </li>
                )}
                {dni && <li><Icono nombre="tarjeta" tamanio={16} />DNI {dni}</li>}
            </ul>

            <dl className="ficha-cliente__numeros">
                <div><dt className="etiqueta">Compras</dt><dd>{compras}</dd></div>
                <div><dt className="etiqueta">Total</dt><dd>{formatoPrecio(totalGastado)}</dd></div>
            </dl>

            <div>
                <h3 className="etiqueta ficha-cliente__rotulo">Direcciones</h3>
                {direcciones.length
                    ? direcciones.map((d) => <p key={d} className="ficha-cliente__direccion">{d}</p>)
                    : <p className="ficha-cliente__vacio">Todavía no cargó ninguna.</p>}
            </div>

            <div>
                <h3 className="etiqueta ficha-cliente__rotulo">Últimos pedidos</h3>
                {pedidos.length ? (
                    <ul className="ficha-cliente__pedidos">
                        {pedidos.slice(0, 4).map((p) => (
                            <li key={p.numero}>
                                <Link to={`/admin/pedidos/${p.numero}`}>{p.numero}</Link>
                                <span>{formatoPrecio(p.total)}</span>
                                <EstadoBadge estado={p.estado} />
                            </li>
                        ))}
                    </ul>
                ) : <p className="ficha-cliente__vacio">Todavía no compró.</p>}
            </div>

            <Casilla etiqueta="Suscripta al newsletter" checked={newsletter} onChange={(e) => onNewsletter?.(e.target.checked)} />
        </section>
    );
}
