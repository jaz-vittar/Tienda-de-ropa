import { useEffect, useId, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import Aviso from '../../components/ui/Aviso';
import EstadoVacio from '../../components/ui/EstadoVacio';
import TarjetaAyuda from '../../components/tienda/TarjetaAyuda';
import PreguntasFrecuentes from '../../components/tienda/PreguntasFrecuentes';
import FormContacto from '../../components/tienda/FormContacto';
import TarjetaContacto from '../../components/tienda/TarjetaContacto';
import ListaLocales from '../../components/tienda/ListaLocales';
import '../../styles/paginas/ayuda.css';

// ── Contenido ─────────────────────────────────────────────────────

const temas = [
    { icono: 'bolsa', titulo: 'Cómo comprar', texto: 'Paso a paso, de la bolsa al pago', to: '/ayuda/como-comprar' },
    { icono: 'camion', titulo: 'Envíos', texto: 'Costos, plazos y seguimiento', to: '/ayuda/envios' },
    { icono: 'tarjeta', titulo: 'Pagos', texto: 'Cuotas, billeteras y transferencias', to: '/ayuda/pagos' },
    { icono: 'cambio', titulo: 'Cambios y devoluciones', texto: 'Plazos y cómo pedirlos', to: '/ayuda/cambios' },
    { icono: 'usuario', titulo: 'Mi cuenta', texto: 'Datos, contraseña y pedidos', to: '/cuenta' },
];

// El valor coincide con la URL: /ayuda/envios filtra por "envios"
const categorias = [
    { valor: 'como-comprar', texto: 'Cómo comprar' },
    { valor: 'envios', texto: 'Envíos' },
    { valor: 'pagos', texto: 'Pagos' },
    { valor: 'cambios', texto: 'Cambios' },
];

const preguntas = [
    {
        id: 'cuenta',
        categoria: 'como-comprar',
        pregunta: '¿Necesito una cuenta para comprar?',
        respuesta: 'No. Podés comprar como invitada con tu email; si te registrás, guardamos tus direcciones y ves tus pedidos.',
    },
    {
        id: 'demora-envio',
        categoria: 'envios',
        pregunta: '¿Cuánto tarda el envío?',
        respuesta: 'En CABA y GBA llega en 24 a 72 h hábiles. En el resto del país, entre 3 y 7 días hábiles. Cuando sale el pedido te mandamos el número de seguimiento por email.',
    },
    {
        id: 'envio-gratis',
        categoria: 'envios',
        pregunta: '¿Cuándo es gratis?',
        respuesta: 'El envío es gratis en compras desde $ 250.000 a todo el país. El retiro en nuestros locales es siempre gratis.',
    },
    {
        id: 'medios-pago',
        categoria: 'pagos',
        pregunta: '¿Qué medios de pago aceptan?',
        respuesta: 'Tarjetas de crédito y débito (Visa, Mastercard, Amex), billeteras virtuales y transferencia. Con crédito tenés 3 y 6 cuotas sin interés.',
    },
    {
        id: 'cambio',
        categoria: 'cambios',
        pregunta: '¿Cómo hago un cambio?',
        respuesta: 'Tenés 30 días desde que recibís el pedido. Entrá a Mi cuenta, elegí el pedido y tocá "Pedir un cambio", o acercate a cualquiera de nuestros locales con la prenda y su etiqueta.',
    },
    {
        id: 'arrepentimiento',
        categoria: 'cambios',
        pregunta: '¿Qué es el botón de arrepentimiento?',
        respuesta: 'Podés cancelar tu compra dentro de los 10 días corridos desde que la recibiste, sin dar motivos. Lo pedís desde el botón de arrepentimiento al pie de la página.',
    },
];

const locales = [
    { nombre: 'Palermo', direccion: 'Honduras 4800', horario: '10 a 20 h' },
    { nombre: 'Recoleta', direccion: 'Av. Alvear 1600', horario: '10 a 20 h' },
    { nombre: 'Córdoba', direccion: 'Nueva Córdoba', horario: '10 a 20 h' },
];

// ──────────────────────────────────────────────────────────────────

// Sin tildes ni mayúsculas, para que "envio" encuentre "envío"
const normalizar = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// /ayuda, /ayuda/:tema (filtra las preguntas) y /contacto (baja hasta el formulario)
export default function Ayuda() {
    const { tema } = useParams();
    const { pathname, state } = useLocation();
    const mantenerScroll = Boolean(state?.mantenerScroll);
    const navigate = useNavigate();
    const idBuscador = useId();

    const [busqueda, setBusqueda] = useState('');
    const [enviado, setEnviado] = useState(false);
    const [envios, setEnvios] = useState(0); // para limpiar el formulario después de enviar

    const categoria = categorias.some((c) => c.valor === tema) ? tema : 'todas';

    // Bajar a la sección que corresponde según la URL (no si fue un toque en los filtros)
    useEffect(() => {
        const destino = pathname === '/contacto' ? 'contacto' : tema ? 'preguntas' : null;
        if (!destino || mantenerScroll) return undefined;
        // setTimeout: después de que el layout suba al principio de la página
        const id = setTimeout(() => document.getElementById(destino)?.scrollIntoView({ behavior: 'smooth' }), 0);
        return () => clearTimeout(id);
    }, [pathname, tema, mantenerScroll]);

    const texto = normalizar(busqueda.trim());
    const encontradas = texto
        ? preguntas.filter((p) => normalizar(`${p.pregunta} ${p.respuesta}`).includes(texto))
        : preguntas;

    const cambiarCategoria = (valor) => {
        navigate(valor === 'todas' ? '/ayuda' : `/ayuda/${valor}`, { replace: true, state: { mantenerScroll: true } });
    };

    // Muestra el aviso de enviado y deja el formulario vacío
    const enviarMensaje = () => {
        setEnviado(true);
        setEnvios((n) => n + 1);
    };

    return (
        <div className="ayuda">
            <section className="ayuda__hero">
                <p className="etiqueta ayuda__eyebrow">Centro de ayuda</p>
                <h1 className="ayuda__titulo">¿En qué te <span className="cursiva">ayudamos?</span></h1>
                <form className="ayuda__buscador" role="search" onSubmit={(e) => { e.preventDefault(); document.getElementById('preguntas')?.scrollIntoView({ behavior: 'smooth' }); }}>
                    <label htmlFor={idBuscador} className="visually-hidden">Buscar en la ayuda</label>
                    <Icono nombre="buscar" tamanio={18} />
                    <input
                        id={idBuscador}
                        type="search"
                        className="input"
                        placeholder="Buscá: envío, cambio, cuotas..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </form>
            </section>

            <div className="contenedor">
                <ul className="ayuda__temas">
                    {temas.map((t) => (
                        <li key={t.titulo}><TarjetaAyuda {...t} /></li>
                    ))}
                </ul>

                <section id="preguntas" className="ayuda__preguntas" aria-labelledby="titulo-preguntas">
                    <h2 id="titulo-preguntas" className="ayuda__subtitulo">Preguntas frecuentes</h2>
                    <PreguntasFrecuentes
                        preguntas={encontradas}
                        categorias={categorias}
                        categoria={categoria}
                        onCambiarCategoria={cambiarCategoria}
                        vacio={(
                            <EstadoVacio
                                icono="buscar"
                                titulo="No encontramos respuestas"
                                texto={texto ? `Nada coincide con "${busqueda.trim()}" en esta sección. Probá con otra palabra o escribinos.` : 'No hay preguntas en esta sección.'}
                            >
                                <a href="#contacto" className="btn btn--contorno">Escribinos</a>
                            </EstadoVacio>
                        )}
                    />
                </section>

                <section id="contacto" className="ayuda__contacto" aria-label="Contacto">
                    <div className="ayuda__formulario">
                        {enviado && (
                            <Aviso tipo="exito" onCerrar={() => setEnviado(false)}>
                                ¡Gracias! Recibimos tu mensaje y te respondemos por email en menos de 48 h hábiles.
                            </Aviso>
                        )}
                        <FormContacto key={envios} onEnviar={enviarMensaje} />
                    </div>
                    <aside className="ayuda__lateral">
                        <TarjetaContacto titulo="WhatsApp" texto="Lunes a viernes de 9 a 18 h" href="https://wa.me/" />
                        <div className="ayuda__locales">
                            <ListaLocales locales={locales} />
                        </div>
                    </aside>
                </section>
            </div>
        </div>
    );
}
