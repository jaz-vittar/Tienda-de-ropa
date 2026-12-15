import { NavLink } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import Icono from '../ui/Icono';
import Logo from '../ui/Logo';
import { puedeVer } from '../../utils/permisos';
import '../../styles/admin/layout-admin.css';

// seccion: la clave de utils/permisos.js (si el rol no la puede ver, no aparece en el menú)
const itemsPorDefecto = [
    { texto: 'Dashboard', to: '/admin', icono: 'casa', end: true },
    { texto: 'Productos', to: '/admin/productos', icono: 'caja' },
    { texto: 'Categorías', to: '/admin/categorias', icono: 'lista', seccion: 'categorias' },
    { texto: 'Pedidos', to: '/admin/pedidos', icono: 'bolsa', clave: 'pedidos' },
    { texto: 'Clientes', to: '/admin/clientes', icono: 'usuarios', seccion: 'clientes' },
    { texto: 'Cupones', to: '/admin/cupones', icono: 'cupon', seccion: 'cupones' },
    { texto: 'Devoluciones', to: '/admin/devoluciones', icono: 'devolucion', clave: 'devoluciones' },
    { texto: 'Contenido', to: '/admin/contenido', icono: 'imagen', seccion: 'contenido' },
    { texto: 'Configuración', to: '/admin/configuracion', icono: 'engranaje', seccion: 'configuracion' },
    { texto: 'Usuarios', to: '/admin/usuarios', icono: 'escudo', seccion: 'usuarios' },
];

// Fijo a la izquierda en pantallas grandes; menú deslizable en pantallas chicas (responsive="lg").
// contadores: { pedidos: 7 }   usuario: { rol } (rol con el código del contrato: 'admin', 'duena'...),
// para mostrar solo las secciones que puede ver. El perfil y cerrar sesión están en la barra de arriba.
export default function SidebarAdmin({ usuario, items = itemsPorDefecto, contadores = {}, abierto = false, onCerrar }) {
    const visibles = items.filter((item) => !item.seccion || puedeVer(usuario, item.seccion));

    return (
        <Offcanvas show={abierto} onHide={onCerrar} responsive="lg" placement="start" className="sidebar-admin" aria-label="Menú del panel">
            <div className="sidebar-admin__contenido">
                <Logo to="/admin" admin />

                <nav className="sidebar-admin__nav" aria-label="Secciones del panel">
                    <ul>
                        {visibles.map((item) => {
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
            </div>
        </Offcanvas>
    );
}
