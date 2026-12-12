import { Link } from 'react-router-dom';
import EstadoVacio from '../../components/ui/EstadoVacio';

// 404 dentro del panel (mantiene el menú lateral). También el 403: <NoEncontradaAdmin codigo="403" titulo="..." />
export default function NoEncontradaAdmin({ codigo = '404', titulo = 'Esta sección no existe', texto = 'Revisá la dirección o volvé al dashboard.' }) {
    return (
        <EstadoVacio codigo={codigo} titulo={titulo} texto={texto}>
            <Link to="/admin" className="btn">Ir al dashboard</Link>
        </EstadoVacio>
    );
}
