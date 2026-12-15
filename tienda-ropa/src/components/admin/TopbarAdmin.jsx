import { Link } from 'react-router-dom';
import { Dropdown } from 'react-bootstrap';
import Icono from '../ui/Icono';
import BuscadorAdmin from './BuscadorAdmin';
import PerfilAdmin from './PerfilAdmin';
import '../../styles/admin/layout-admin.css';

// Buscador general (+ lo que venga en children, como las fechas del dashboard) + Ver tienda +
// campanita con los avisos + perfil y cerrar sesión
// notificaciones: [{ id, texto, detalle, to, nueva }]   onVerAvisos: al abrir la campanita
export default function TopbarAdmin({ usuario, onBuscar, onAbrirMenu, notificaciones = [], onVerAvisos, onCerrarSesion, urlTienda = '/', children }) {
    const nuevas = notificaciones.filter((n) => n.nueva).length;

    return (
        <header className="topbar-admin">
            <button type="button" className="icono topbar-admin__menu" onClick={onAbrirMenu} aria-label="Abrir menú">
                <Icono nombre="menu" />
            </button>
            <BuscadorAdmin usuario={usuario} onBuscar={onBuscar} className="topbar-admin__buscador" />
            {children && <div className="topbar-admin__extra">{children}</div>}
            <div className="topbar-admin__acciones">
                <a href={urlTienda} target="_blank" rel="noreferrer" className="btn btn--contorno btn--chico" aria-label="Ver tienda" title="Ver tienda">
                    <Icono nombre="ojo" tamanio={16} />
                    <span className="topbar-admin__texto">Ver tienda</span>
                </a>
                <Dropdown align="end" onToggle={(abierto) => abierto && onVerAvisos?.()}>
                    <Dropdown.Toggle
                        as="button"
                        type="button"
                        className="icono topbar-admin__campana"
                        aria-label={nuevas > 0 ? `Notificaciones, ${nuevas} sin leer` : 'Notificaciones'}
                    >
                        <Icono nombre="campana" />
                        {nuevas > 0 && <span className="topbar-admin__punto" aria-hidden="true" />}
                    </Dropdown.Toggle>
                    <Dropdown.Menu className="topbar-admin__avisos">
                        <Dropdown.Header className="etiqueta">Avisos</Dropdown.Header>
                        {notificaciones.length === 0 && <p className="topbar-admin__sin-avisos">No hay avisos nuevos.</p>}
                        {notificaciones.map((n) => (
                            <Dropdown.Item as={Link} key={n.id} to={n.to} className="topbar-admin__aviso">
                                {n.nueva && <span className="topbar-admin__nuevo" aria-label="Nuevo" />}
                                <span>
                                    <span className="topbar-admin__aviso-texto">{n.texto}</span>
                                    {n.detalle && <span className="topbar-admin__aviso-detalle">{n.detalle}</span>}
                                </span>
                            </Dropdown.Item>
                        ))}
                    </Dropdown.Menu>
                </Dropdown>
                {usuario && <PerfilAdmin usuario={usuario} onCerrarSesion={onCerrarSesion} />}
            </div>
        </header>
    );
}
