import { NavLink } from 'react-router-dom';
import { dosDigitos } from '../../utils/formato';
import '../../styles/tienda/listado-productos.css';

// Lateral del listado: [01] Ver todo, [02] Midi...   items: [{ texto, to }]
export default function ListaSubcategorias({ items }) {
    return (
        <ul className="lista-subcategorias">
            {items.map((item, i) => (
                <li key={item.to}>
                    <NavLink to={item.to} end className="lista-subcategorias__link etiqueta">
                        <span className="numero">[{dosDigitos(i + 1)}]</span>
                        {item.texto}
                    </NavLink>
                </li>
            ))}
        </ul>
    );
}
