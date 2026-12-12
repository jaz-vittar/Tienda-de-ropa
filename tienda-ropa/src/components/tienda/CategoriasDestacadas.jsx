import { Link } from 'react-router-dom';
import { dosDigitos } from '../../utils/formato';
import '../../styles/tienda/inicio.css';

// [01] Vestidos  [02] Sastrería ...   categorias: [{ texto, to }]
export default function CategoriasDestacadas({ categorias }) {
    return (
        <nav className="categorias-destacadas" aria-label="Categorías">
            <ul>
                {categorias.map((categoria, i) => (
                    <li key={categoria.to}>
                        <Link to={categoria.to}>
                            <span className="numero">[{dosDigitos(i + 1)}]</span>
                            {categoria.texto}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
