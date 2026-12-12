import { Link } from 'react-router-dom';
import EstadoVacio from '../../components/ui/EstadoVacio';

// 404 dentro del panel (mantiene el menú lateral)
export default function NoEncontradaAdmin({ titulo = 'Esta sección no existe', texto = 'Revisá la dirección o volvé al dashboard.' }) {
    return (
        <EstadoVacio codigo="404" titulo={titulo} texto={texto}>
            <Link to="/admin" className="btn">Ir al dashboard</Link>
        </EstadoVacio>
    );
}
