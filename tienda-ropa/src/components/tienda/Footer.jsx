import { Link } from 'react-router-dom';
import { Accordion } from 'react-bootstrap';
import Icono from '../ui/Icono';
import Logo from '../ui/Logo';
import MediosPago from './MediosPago';
import '../../styles/tienda/footer.css';

const columnas = [
    {
        titulo: 'Ayuda',
        links: [
            { texto: 'Cómo comprar', to: '/ayuda/como-comprar' },
            { texto: 'Envíos', to: '/ayuda/envios' },
            { texto: 'Medios de pago', to: '/ayuda/pagos' },
            { texto: 'Cambios y devoluciones', to: '/ayuda/cambios' },
            { texto: 'Preguntas frecuentes', to: '/ayuda' },
        ],
    },
    {
        titulo: 'Hibia',
        links: [
            { texto: 'Nuestra historia', to: '/historia' },
            { texto: 'Locales', to: '/locales' },
            { texto: 'Contacto', to: '/contacto' },
            { texto: 'Mi cuenta', to: '/cuenta' },
        ],
    },
    {
        titulo: 'Legales',
        links: [
            { texto: 'Términos y condiciones', to: '/legales/terminos' },
            { texto: 'Política de privacidad', to: '/legales/privacidad' },
        ],
    },
];

const redes = [
    { icono: 'instagram', texto: 'Instagram', href: 'https://instagram.com' },
    { icono: 'tiktok', texto: 'TikTok', href: 'https://tiktok.com' },
    { icono: 'chat', texto: 'WhatsApp', href: 'https://wa.me/' },
];

function BotonArrepentimiento({ className }) {
    return (
        <Link to="/arrepentimiento" className={`btn btn--contorno btn--chico footer__arrepentimiento ${className}`}>
            Botón de arrepentimiento
        </Link>
    );
}

// En desktop las columnas se ven abiertas; en mobile son un acordeón.
export default function Footer() {
    return (
        <footer className="footer">
            <div className="contenedor">
                <div className="footer__grilla">
                    <div className="footer__marca">
                        <Logo tamanio="lg" />
                        <p>Ropa de fibras naturales, hecha para quedarse.</p>
                        <div className="footer__redes">
                            {redes.map((red) => (
                                <a key={red.icono} href={red.href} className="footer__red" aria-label={red.texto} target="_blank" rel="noreferrer">
                                    <Icono nombre={red.icono} tamanio={16} />
                                </a>
                            ))}
                        </div>
                    </div>

                    <Accordion alwaysOpen className="footer__columnas">
                        {columnas.map((columna) => (
                            <Accordion.Item key={columna.titulo} eventKey={columna.titulo} className="footer__columna">
                                <Accordion.Header as="h3">{columna.titulo}</Accordion.Header>
                                <Accordion.Body>
                                    <ul className="footer__links">
                                        {columna.links.map((link) => (
                                            <li key={link.to}><Link to={link.to}>{link.texto}</Link></li>
                                        ))}
                                    </ul>
                                    {columna.titulo === 'Legales' && <BotonArrepentimiento className="solo-desktop" />}
                                </Accordion.Body>
                            </Accordion.Item>
                        ))}
                    </Accordion>

                    {/* En mobile queda siempre a la vista, fuera del acordeón */}
                    <BotonArrepentimiento className="solo-mobile" />
                </div>

                <div className="footer__base">
                    <p>© {new Date().getFullYear()} Hibia · Todos los derechos reservados</p>
                    <MediosPago />
                </div>
            </div>
        </footer>
    );
}
