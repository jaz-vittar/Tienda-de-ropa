import { Link } from 'react-router-dom';
import '../../styles/ui/logo.css';

// Pétalo de la flor del logo (sale del centro hacia arriba); se repite girado 5 veces
const petalo = 'M0,0 C-14,-14 -50,-44 -50,-74 C-50,-98 -28,-108 -13,-99 C-5,-105 5,-105 13,-99 C28,-108 50,-98 50,-74 C50,-44 14,-14 0,0Z';
const giros = [-8, 64, 136, 208, 280];
const estambres = [[27.6, -86], [34.9, -91.6], [44, -90.4], [49.6, -83.1], [48.4, -74]];

// La flor de Hibia (la misma del logo horizontal de public/img)
export function FlorHibia({ className = '' }) {
    return (
        <svg className={`flor-hibia ${className}`} viewBox="-112 -112 224 224" aria-hidden="true" focusable="false">
            {giros.map((g) => (
                <path key={g} d={petalo} transform={`rotate(${g})`} className="flor-hibia__petalo" strokeWidth="3" strokeLinejoin="round" />
            ))}
            <path d="M0,0 C8,-24 18,-50 38,-80" className="flor-hibia__estambre" strokeWidth="3.4" fill="none" strokeLinecap="round" />
            {estambres.map(([x, y]) => (
                <g key={x}>
                    <line x1="38" y1="-80" x2={x} y2={y} className="flor-hibia__estambre" strokeWidth="1.6" />
                    <circle cx={x} cy={y} r="4.6" className="flor-hibia__punta" />
                </g>
            ))}
        </svg>
    );
}

// Flor + "Hibia". simple: versión del checkout (solo el nombre, en velvet)
export default function Logo({ to = '/', tamanio = 'md', admin = false, simple = false }) {
    return (
        <Link to={to} className={`marca marca--${tamanio} ${simple ? 'marca--simple' : ''}`} aria-label="Hibia, ir al inicio">
            <span className="logo">
                {!simple && <FlorHibia className="marca__flor" />}
                Hibia
            </span>
            {admin && <span className="marca__admin etiqueta">Admin</span>}
        </Link>
    );
}
