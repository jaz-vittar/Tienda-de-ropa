import { Link } from 'react-router-dom';
import Icono from '../ui/Icono';
import '../../styles/tienda/ayuda.css';

// "Cómo comprar", "Envíos", "Pagos"...
export default function TarjetaAyuda({ icono, titulo, texto, to }) {
    return (
        <Link to={to} className="tarjeta-ayuda">
            <span className="tarjeta-ayuda__icono"><Icono nombre={icono} tamanio={16} /></span>
            <h3 className="tarjeta-ayuda__titulo">{titulo}</h3>
            <p>{texto}</p>
        </Link>
    );
}
