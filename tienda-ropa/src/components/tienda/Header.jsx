import { Link, NavLink } from 'react-router-dom';
import Icono from '../ui/Icono';
import Logo from '../ui/Logo';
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
                <Link to="/cuenta" className="icono header__ocultar-mobile" aria-label="Mi cuenta">
                    <Icono nombre="usuario" />
                </Link>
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
