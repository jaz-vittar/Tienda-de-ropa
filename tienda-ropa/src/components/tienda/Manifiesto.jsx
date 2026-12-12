import { Link } from 'react-router-dom';
import '../../styles/tienda/inicio.css';

// Frase grande centrada: "Fibras naturales, talles reales y prendas pensadas para quedarse..."
export default function Manifiesto({ eyebrow = 'Nuestra forma de hacer ropa', enlace, children }) {
    return (
        <section className="manifiesto contenedor">
            <p className="etiqueta manifiesto__eyebrow">✦ {eyebrow}</p>
            <blockquote className="manifiesto__texto">{children}</blockquote>
            {enlace && <Link to={enlace.to} className="link-texto link-subrayado">{enlace.texto}</Link>}
        </section>
    );
}
