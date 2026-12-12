import { formatoPrecio } from '../../utils/formato';
import '../../styles/tienda/tarjeta-producto.css';

// Precio normal, o tachado + oferta en velvet
export default function Precio({ precio, oferta, className = '' }) {
    if (oferta && oferta < precio) {
        return (
            <p className={`precio ${className}`}>
                <span className="visually-hidden">Antes</span>
                <span className="precio-anterior">{formatoPrecio(precio)}</span>
                <span className="visually-hidden">Ahora</span>
                <span className="precio-oferta">{formatoPrecio(oferta)}</span>
            </p>
        );
    }
    return <p className={`precio ${className}`}><span>{formatoPrecio(precio)}</span></p>;
}
