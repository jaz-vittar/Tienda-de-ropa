import { Link } from 'react-router-dom';
import Icono from '../ui/Icono';
import Logo from '../ui/Logo';
import '../../styles/tienda/header.css';

// Header de bolsa, checkout e ingreso: volver · Hibia · compra segura
export default function HeaderSimple({ volver = { texto: 'Seguir comprando', to: '/' }, seguridad = 'Compra segura' }) {
    return (
        <header className="header-simple">
            <Link to={volver.to} className="header-simple__volver link-texto" aria-label={volver.texto}>
                <Icono nombre="flechaIzq" tamanio={16} />
                <span>{volver.texto}</span>
            </Link>
            <Logo simple />
            <p className="header-simple__seguro">
                <Icono nombre="escudo" tamanio={16} />
                <span>{seguridad}</span>
            </p>
        </header>
    );
}
