import Icono from '../ui/Icono';
import '../../styles/tienda/ayuda.css';

// "WhatsApp · Lunes a viernes de 9 a 18 h"
export default function TarjetaContacto({ icono = 'chat', titulo, texto, href }) {
    return (
        <a href={href} className="tarjeta-contacto" target="_blank" rel="noreferrer">
            <span className="tarjeta-contacto__icono"><Icono nombre={icono} /></span>
            <span>
                <span className="tarjeta-contacto__titulo">{titulo}</span>
                <span className="tarjeta-contacto__texto">{texto}</span>
            </span>
        </a>
    );
}
