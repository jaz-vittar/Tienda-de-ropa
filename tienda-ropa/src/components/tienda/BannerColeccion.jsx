import { Link } from 'react-router-dom';
import '../../styles/tienda/inicio.css';

// "Noches de velvet →"
// variante 'superpuesto': texto sobre la foto (desktop). 'tarjeta': texto + botón debajo (mobile).
export default function BannerColeccion({ imagen, alt = '', eyebrow, titulo, to, textoBoton = 'Descubrir', variante = 'superpuesto' }) {
    return (
        <Link to={to} className={`banner-coleccion banner-coleccion--${variante}`}>
            <div className="banner-coleccion__foto">
                {imagen && <img src={imagen} alt={alt} loading="lazy" />}
            </div>
            <div className="banner-coleccion__texto">
                {eyebrow && <p className="etiqueta">{eyebrow}</p>}
                <h3 className="banner-coleccion__titulo">
                    {titulo}{variante === 'superpuesto' && ' →'}
                </h3>
                {variante === 'tarjeta' && <span className="btn">{textoBoton}</span>}
            </div>
        </Link>
    );
}
