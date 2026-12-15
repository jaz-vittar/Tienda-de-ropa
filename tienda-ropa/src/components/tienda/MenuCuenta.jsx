import { NavLink } from 'react-router-dom';
import Icono from '../ui/Icono';
import Avatar from '../ui/Avatar';
import { useSesion } from '../../hooks/useSesion';
import { useFotoPerfil } from '../../utils/fotoPerfil';
import '../../styles/tienda/mi-cuenta.css';

const linksPorDefecto = [
    { texto: 'Mis pedidos', to: '/cuenta/pedidos' },
    { texto: 'Mis datos', to: '/cuenta/datos' },
    { texto: 'Direcciones', to: '/cuenta/direcciones' },
    { texto: 'Favoritos', to: '/cuenta/favoritos' },
];

// Lateral de "Mi cuenta".  usuario: { nombre, email }
// links: [{ texto, to, end }]  (end: solo se marca si la ruta es exactamente esa)
export default function MenuCuenta({ usuario, links = linksPorDefecto, onCerrarSesion }) {
    const foto = useFotoPerfil(useSesion().usuario);
    return (
        <aside className="menu-cuenta">
            <div className="menu-cuenta__usuario">
                <Avatar nombre={usuario.nombre} foto={foto} />
                <div>
                    <p className="menu-cuenta__nombre">{usuario.nombre}</p>
                    <p className="menu-cuenta__email">{usuario.email}</p>
                </div>
            </div>
            <nav aria-label="Mi cuenta">
                <ul>
                    {links.map((link) => (
                        <li key={link.to}>
                            <NavLink to={link.to} end={link.end} className="menu-cuenta__link">{link.texto}</NavLink>
                        </li>
                    ))}
                </ul>
            </nav>
            <button type="button" className="menu-cuenta__salir" onClick={onCerrarSesion}>
                <Icono nombre="salir" tamanio={16} />
                Cerrar sesión
            </button>
        </aside>
    );
}
