import { Link, useOutletContext } from 'react-router-dom';
import EstadoVacio from '../../components/ui/EstadoVacio';
import '../../styles/paginas/no-encontrada.css';

// 404: cualquier URL que no existe dentro de la tienda
export default function NoEncontrada() {
    const { abrirBuscador } = useOutletContext();

    return (
        <div className="no-encontrada contenedor">
            <EstadoVacio
                codigo="404"
                grande
                titulo="Esta página se fue de viaje"
                texto="El link no existe o el producto ya no está disponible."
            >
                <Link to="/" className="btn">Ir al inicio</Link>
                <button type="button" className="btn btn--contorno" onClick={abrirBuscador}>Buscar</button>
            </EstadoVacio>
        </div>
    );
}
