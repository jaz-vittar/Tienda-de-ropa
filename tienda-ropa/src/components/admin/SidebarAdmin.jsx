import { NavLink } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import Icono from '../ui/Icono';
import Logo from '../ui/Logo';
import Avatar from '../ui/Avatar';
import '../../styles/admin/layout-admin.css';

const itemsPorDefecto = [
    { texto: 'Dashboard', to: '/admin', icono: 'casa', end: true },
    { texto: 'Productos', to: '/admin/productos', icono: 'caja' },
    { texto: 'Categorías', to: '/admin/categorias', icono: 'lista' },
    { texto: 'Pedidos', to: '/admin/pedidos', icono: 'bolsa', clave: 'pedidos' },
    { texto: 'Clientes', to: '/admin/clientes', icono: 'usuarios' },
    { texto: 'Cupones', to: '/admin/cupones', icono: 'cupon' },
    { texto: 'Devoluciones', to: '/admin/devoluciones', icono: 'devolucion', clave: 'devoluciones' },
    { texto: 'Contenido', to: '/admin/contenido', icono: 'imagen' },
    { texto: 'Configuración', to: '/admin/configuracion', icono: 'engranaje' },
    { texto: 'Usuarios', to: '/admin/usuarios', icono: 'escudo' },
];

// Fijo a la izquierda en pantallas grandes; menú deslizable en pantallas chicas (responsive="lg").
// contadores: { pedidos: 7 }   usuario: { nombre, rol }
export default function SidebarAdmin({ usuario, items = itemsPorDefecto, contadores = {}, abierto = false, onCerrar, onCerrarSesion }) {
    return (
        <Offcanvas show={abierto} onHide={onCerrar} responsive="lg" placement="start" className="sidebar-admin" aria-label="Menú del panel">
            <div className="sidebar-admin__contenido">
                <Logo to="/admin" admin />

                <nav className="sidebar-admin__nav" aria-label="Secciones del panel">
                    <ul>
                        {items.map((item) => {
                            const cantidad = item.clave ? contadores[item.clave] : 0;
                            return (
                                <li key={item.to}>
                                    <NavLink to={item.to} end={item.end} className="sidebar-admin__link" onClick={onCerrar}>
                                        <Icono nombre={item.icono} />
                                        <span>{item.texto}</span>
                                        {cantidad > 0 && (
                                            <span className="sidebar-admin__contador">
                                                {cantidad}<span className="visually-hidden"> pendientes</span>
                                            </span>
                                        )}
                                    </NavLink>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="sidebar-admin__usuario">
                    <Avatar nombre={usuario.nombre} tamanio="sm" />
                    <div>
                        <p className="sidebar-admin__nombre">{usuario.nombre}</p>
                        <p className="sidebar-admin__rol">{usuario.rol}</p>
                    </div>
                    <button type="button" className="icono" onClick={onCerrarSesion} aria-label="Cerrar sesión">
                        <Icono nombre="salir" />
                    </button>
                </div>
            </div>
        </Offcanvas>
    );
}
