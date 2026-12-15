import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Icono from '../ui/Icono';
import Logo from '../ui/Logo';
import Avatar from '../ui/Avatar';
import { useSesion } from '../../hooks/useSesion';
import { useFotoPerfil } from '../../utils/fotoPerfil';
import '../../styles/tienda/header.css';

const linksPorDefecto = [
    { texto: 'Novedades', to: '/novedades' },
    { texto: 'Vestidos', to: '/vestidos' },
    { texto: 'Sastrería', to: '/sastreria' },
    { texto: 'Tejidos', to: '/tejidos' },
    { texto: 'Accesorios', to: '/accesorios' },
    { texto: 'Sale', to: '/sale', destacado: true },
];

// variante 'links': categorías a la izquierda (en pantallas chicas pasa a hamburguesa)
// variante 'menu': botón "Menú" a la izquierda siempre (inicio y ficha de producto)
export default function Header({ variante = 'links', links = linksPorDefecto, cantidadBolsa = 0, onAbrirMenu, onAbrirBuscador, onAbrirBolsa }) {
    const { usuario, salir } = useSesion();
    const foto = useFotoPerfil(usuario);
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const cerrarSesion = () => {
        salir();
        navigate('/');
    };

    return (
        <header className={`header header--${variante}`}>
            <div className="header__izquierda">
                <button type="button" className="header__menu link-texto" onClick={onAbrirMenu} aria-label="Abrir menú">
                    <Icono nombre="menu" tamanio={20} />
                    <span className="header__menu-texto">Menú</span>
                </button>
                {variante === 'links' && (
                    <nav className="header__links" aria-label="Categorías">
                        {links.map((link) => (
                            <NavLink key={link.to} to={link.to} className={`header__link etiqueta ${link.destacado ? 'header__link--sale' : ''}`}>
                                {link.texto}
                            </NavLink>
                        ))}
                    </nav>
                )}
            </div>

            <Logo />

            <div className="header__iconos">
                <button type="button" className="icono" onClick={onAbrirBuscador} aria-label="Buscar">
                    <Icono nombre="buscar" />
                </button>
                {/* Con sesión: el perfil (foto o iniciales) y al lado "Cerrar sesión". Sin sesión: "Iniciar sesión". */}
                {usuario ? (
                    <>
                        <Link to="/cuenta" className="icono header__ocultar-mobile" aria-label="Mi cuenta">
                            <Avatar nombre={usuario.nombre} foto={foto} tamanio="xs" tono="velvet" />
                        </Link>
                        <button type="button" className="header__sesion" onClick={cerrarSesion} aria-label="Cerrar sesión">
                            <Icono nombre="salir" tamanio={16} />
                            <span className="header__sesion-texto etiqueta">Cerrar sesión</span>
                        </button>
                    </>
                ) : (
                    <Link to="/login" state={{ desde: pathname }} className="header__sesion" aria-label="Iniciar sesión">
                        <Icono nombre="usuario" tamanio={17} />
                        <span className="header__sesion-texto etiqueta">Iniciar sesión</span>
                    </Link>
                )}
                {variante === 'links' && (
                    <Link to="/favoritos" className="icono header__ocultar-mobile" aria-label="Favoritos">
                        <Icono nombre="corazon" />
                    </Link>
                )}
                <button type="button" className="header__bolsa" onClick={onAbrirBolsa} aria-label={`Abrir bolsa, ${cantidadBolsa} productos`}>
                    <Icono nombre="bolsa" />
                    <span className="header__bolsa-texto etiqueta">Bolsa</span>
                    {cantidadBolsa > 0 && <span className="header__contador" aria-hidden="true">{cantidadBolsa}</span>}
                </button>
            </div>
        </header>
    );
}
