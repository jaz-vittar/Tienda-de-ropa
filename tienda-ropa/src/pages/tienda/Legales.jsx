import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import Migas from '../../components/ui/Migas';
import NoEncontrada from './NoEncontrada';
import '../../styles/paginas/legales.css';

// ── Textos de ejemplo ────────────────────────────────────────────

const actualizacion = '1 de diciembre de 2026';

const empresa = [
    { etiqueta: 'Razón social', valor: 'Hibia Indumentaria SRL' },
    { etiqueta: 'CUIT', valor: '30-12345678-9' },
    { etiqueta: 'Domicilio', valor: '25 de Mayo 450, San Miguel de Tucumán' },
    { etiqueta: 'Contacto', valor: 'hola@hibia.com.ar' },
];

const secciones = [
    {
        clave: 'terminos',
        titulo: 'Términos y condiciones',
        puntos: [
            { titulo: 'Quiénes somos', texto: 'Este sitio pertenece a Hibia Indumentaria SRL. Al navegar o comprar aceptás estas condiciones.' },
            { titulo: 'Cuentas', texto: 'Podés comprar como invitada o con una cuenta. Sos responsable de cuidar tu contraseña y de que tus datos sean correctos.' },
            { titulo: 'Precios y stock', texto: 'Los precios están en pesos e incluyen IVA. Pueden cambiar sin aviso, pero se respeta el precio del momento en que confirmás la compra. Si un producto se queda sin stock después de pagar, te devolvemos el dinero.' },
            { titulo: 'Pagos', texto: 'Aceptamos tarjetas de crédito y débito, billeteras virtuales y transferencia. Los pagos se procesan con una plataforma externa; no guardamos los datos de tu tarjeta.' },
            { titulo: 'Envíos', texto: 'Enviamos a todo el país en 3 a 5 días hábiles, o podés retirar gratis en un local. Los plazos corren desde que se acredita el pago.' },
            { titulo: 'Cambios', texto: <>Tenés 30 días para cambiar una prenda sin uso y con etiquetas. Más detalle en la pestaña <Link to="/legales/cambios" className="legales__link">Cambios y devoluciones</Link>.</> },
        ],
    },
    {
        clave: 'privacidad',
        titulo: 'Política de privacidad',
        puntos: [
            { titulo: 'Qué datos pedimos', texto: 'Nombre, email, DNI, teléfono y dirección de entrega. Solo lo necesario para procesar tu compra y enviarla.' },
            { titulo: 'Para qué los usamos', texto: 'Para gestionar pedidos, avisarte el estado del envío y, si te suscribís, mandarte novedades. Nunca vendemos tus datos.' },
            { titulo: 'Cookies', texto: 'Usamos cookies para recordar tu bolsa y tu sesión, y para medir visitas de forma anónima.' },
            { titulo: 'Tus derechos', texto: 'Podés pedir ver, corregir o borrar tus datos escribiendo a privacidad@hibia.com.ar. Así lo establece la Ley 25.326 de Protección de Datos Personales.' },
            { titulo: 'Seguridad', texto: 'Las contraseñas se guardan encriptadas y el sitio usa conexión segura (HTTPS).' },
        ],
    },
    {
        clave: 'cambios',
        titulo: 'Cambios y devoluciones',
        puntos: [
            { titulo: 'Cambios', texto: 'Hasta 30 días desde que recibís el pedido. La prenda tiene que estar sin uso, con etiquetas y con su comprobante.' },
            { titulo: 'Cómo pedirlo', texto: <>Desde <Link to="/cuenta/pedidos" className="legales__link">Mi cuenta → Mis pedidos</Link>, o en cualquier local con tu número de pedido.</> },
            { titulo: 'Devoluciones', texto: 'Si la prenda tiene una falla, te devolvemos el dinero por el mismo medio de pago, o la cambiamos sin costo.' },
            { titulo: 'Arrepentimiento', texto: <>Tenés 10 días corridos desde que recibís la compra para arrepentirte, sin dar explicaciones. Podés hacerlo con el <Link to="/arrepentimiento" className="legales__link">Botón de arrepentimiento</Link>.</> },
        ],
    },
    {
        clave: 'consumidor',
        titulo: 'Defensa del consumidor',
        puntos: [
            { titulo: 'Tus derechos', texto: 'Como compradora te protege la Ley 24.240 de Defensa del Consumidor.' },
            { titulo: 'Botón de arrepentimiento', texto: 'Lo encontrás en el pie de todas las páginas, como pide la Resolución 424/2020.' },
            { titulo: 'Reclamos', texto: 'Primero escribinos a hola@hibia.com.ar. Si no lo resolvemos, podés hacer un reclamo en la Ventanilla Federal de Reclamos de Defensa del Consumidor.' },
        ],
    },
];

// ─────────────────────────────────────────────────────────────────

// /legales (abre Términos), /legales/terminos, /legales/privacidad, /legales/cambios, /legales/consumidor
export default function Legales() {
    const { seccion: clave = 'terminos' } = useParams();
    const menu = useRef(null);

    // En mobile el menú es una fila que se desliza: la desplazamos hasta la sección abierta
    useEffect(() => {
        // Esperamos la tipografía: cambia el ancho de cada pestaña
        document.fonts.ready.then(() => {
            const lista = menu.current;
            const activa = lista?.querySelector('[aria-current="page"]');
            if (!activa || lista.scrollWidth <= lista.clientWidth) return;
            lista.scrollLeft = activa.offsetLeft;
        });
    }, [clave]);

    const seccion = secciones.find((s) => s.clave === clave);
    if (!seccion) return <NoEncontrada />;

    return (
        <div className="legales contenedor">
            <header className="legales__encabezado">
                <Migas items={[{ texto: 'Inicio', to: '/' }, { texto: 'Legales' }]} />
                <h1 className="legales__titulo">Legales</h1>
                <p className="legales__fecha">Última actualización: {actualizacion}</p>
            </header>

            <div className="legales__grilla">
                <aside className="legales__lateral">
                    <nav aria-label="Secciones legales">
                        <ul className="legales__menu" ref={menu}>
                            {secciones.map((s) => (
                                <li key={s.clave}>
                                    <Link
                                        to={`/legales/${s.clave}`}
                                        className={`etiqueta legales__opcion ${s.clave === clave ? 'legales__opcion--activa' : ''}`}
                                        aria-current={s.clave === clave ? 'page' : undefined}
                                        state={{ mantenerScroll: true }}
                                    >
                                        {s.titulo}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <Link to="/arrepentimiento" className="btn btn--contorno btn--chico legales__arrepentimiento">
                        Botón de arrepentimiento
                    </Link>
                </aside>

                <article className="legales__contenido">
                    <h2 className="legales__subtitulo">{seccion.titulo}</h2>
                    <ol className="legales__puntos">
                        {seccion.puntos.map((punto, i) => (
                            <li key={punto.titulo} className="legales__punto">
                                <h3 className="legales__punto-titulo">
                                    <span className="legales__numero">{String(i + 1).padStart(2, '0')}</span>
                                    {punto.titulo}
                                </h3>
                                <p className="legales__texto">{punto.texto}</p>
                            </li>
                        ))}
                    </ol>

                    <dl className="legales__empresa">
                        {empresa.map((dato) => (
                            <div key={dato.etiqueta}>
                                <dt className="etiqueta">{dato.etiqueta}</dt>
                                <dd>{dato.valor}</dd>
                            </div>
                        ))}
                    </dl>
                </article>
            </div>
        </div>
    );
}
