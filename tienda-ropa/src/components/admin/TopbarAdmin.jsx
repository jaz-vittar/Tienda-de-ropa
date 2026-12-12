import Icono from '../ui/Icono';
import BuscadorPill from '../ui/BuscadorPill';
import '../../styles/admin/layout-admin.css';

// Buscador general + Ver tienda + campanita
export default function TopbarAdmin({ onBuscar, onAbrirMenu, onNotificaciones, notificaciones = 0, urlTienda = '/' }) {
    return (
        <header className="topbar-admin">
            <button type="button" className="icono topbar-admin__menu" onClick={onAbrirMenu} aria-label="Abrir menú">
                <Icono nombre="menu" />
            </button>
            <BuscadorPill placeholder="Buscar pedidos, productos, clientes..." onBuscar={onBuscar} className="topbar-admin__buscador" />
            <div className="topbar-admin__acciones">
                <a href={urlTienda} target="_blank" rel="noreferrer" className="btn btn--contorno btn--chico">
                    <Icono nombre="ojo" tamanio={16} />
                    <span className="topbar-admin__texto">Ver tienda</span>
                </a>
                <button
                    type="button"
                    className="icono topbar-admin__campana"
                    onClick={onNotificaciones}
                    aria-label={notificaciones > 0 ? `Notificaciones, ${notificaciones} sin leer` : 'Notificaciones'}
                >
                    <Icono nombre="campana" />
                    {notificaciones > 0 && <span className="topbar-admin__punto" aria-hidden="true" />}
                </button>
            </div>
        </header>
    );
}
