import { Link } from 'react-router-dom';
import '../../styles/ui/navegacion.css';

// items: [{ texto: 'Inicio', to: '/' }, { texto: 'Vestidos', to: '/vestidos' }, { texto: 'Midi' }]
export default function Migas({ items }) {
    return (
        <nav className="migas" aria-label="Migas de pan">
            <ol>
                {items.map((item, i) => {
                    const ultimo = i === items.length - 1;
                    return (
                        <li key={item.texto}>
                            {ultimo || !item.to
                                ? <span aria-current={ultimo ? 'page' : undefined}>{item.texto}</span>
                                : <Link to={item.to}>{item.texto}</Link>}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
