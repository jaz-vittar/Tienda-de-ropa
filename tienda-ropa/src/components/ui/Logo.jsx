import { Link } from 'react-router-dom';
import '../../styles/ui/logo.css';

// simple: versión del checkout ("Luma" en velvet, sin punto)
export default function Logo({ to = '/', tamanio = 'md', admin = false, simple = false }) {
    return (
        <Link to={to} className={`marca marca--${tamanio} ${simple ? 'marca--simple' : ''}`} aria-label="Luma, ir al inicio">
            <span className="logo">
                Luma{!simple && <span>.</span>}
            </span>
            {admin && <span className="marca__admin etiqueta">Admin</span>}
        </Link>
    );
}
