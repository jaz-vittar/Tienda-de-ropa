import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Migas from '../../components/ui/Migas';
import Icono from '../../components/ui/Icono';
import ImagenProducto from '../../components/ui/ImagenProducto';
import Manifiesto from '../../components/tienda/Manifiesto';
import '../../styles/paginas/historia.css';

// ── Datos de ejemplo ─────────────────────────────────────────────
// Fotos de la página (las del taller están en public/img/historia).

const fotos = {
    portada: '/img/historia/taller-portada.jpg',
    taller: '/img/historia/taller.jpg',
    vestido: '/img/productos/vestidos/vestido-lucca/arena-2.jpg',
};

const pilares = [
    { titulo: 'Fibras naturales', texto: 'Lino, algodón, seda y lana. Telas que respiran, se lavan fácil y duran.' },
    { titulo: 'Producción local', texto: 'Trabajamos con cuatro talleres de Tucumán que conocemos y visitamos todos los meses.' },
    { titulo: 'Talles reales', texto: 'Del XS al XL, probados en personas reales antes de salir a la venta.' },
];

const hitos = [
    { anio: '2019', titulo: 'El taller', texto: 'Primeras 40 prendas, cosidas en un taller del centro de Tucumán y vendidas por Instagram.' },
    { anio: '2021', titulo: 'Tienda online', texto: 'Lanzamos la web con envíos a todo el país.' },
    { anio: '2023', titulo: 'Yerba Buena', texto: 'Abrimos nuestro segundo local, con probadores amplios y retiro de compras.' },
    { anio: '2026', titulo: 'Barrio Norte', texto: 'Nuestro tercer local, el más grande, con taller de arreglos a la vista.' },
];

const locales = [
    {
        nombre: 'Centro',
        direccion: '25 de Mayo 450',
        zona: 'San Miguel de Tucumán',
        horario: ['Lunes a sábado de 10 a 20 h', 'Domingos de 14 a 20 h'],
        telefono: '381 421 2290',
    },
    {
        nombre: 'Yerba Buena',
        direccion: 'Av. Aconquija 1850',
        zona: 'Yerba Buena, Tucumán',
        horario: ['Lunes a sábado de 10 a 20 h', 'Domingos cerrado'],
        telefono: '381 425 5530',
    },
    {
        nombre: 'Barrio Norte',
        direccion: 'Santiago del Estero 920',
        zona: 'San Miguel de Tucumán',
        horario: ['Lunes a sábado de 10 a 20:30 h', 'Domingos cerrado'],
        telefono: '381 430 7814',
    },
];

// ─────────────────────────────────────────────────────────────────

// /historia y /locales (baja directo a "Nuestros locales")
export default function Historia() {
    const { pathname } = useLocation();
    const [elegido, setElegido] = useState(0);
    const local = locales[elegido];

    useEffect(() => {
        if (pathname !== '/locales') return undefined;
        const id = setTimeout(() => document.getElementById('locales')?.scrollIntoView({ behavior: 'smooth' }), 0);
        return () => clearTimeout(id);
    }, [pathname]);

    const comoLlegar = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Hibia ${local.direccion}, ${local.zona}`)}`;
    // Mapa de Google embebido (no necesita clave): busca la dirección del local
    const mapa = `https://maps.google.com/maps?q=${encodeURIComponent(`${local.direccion}, ${local.zona}, Tucumán, Argentina`)}&z=16&output=embed`;

    return (
        <div className="historia">
            {/* Portada */}
            <section className="historia__portada">
                <div className="historia__portada-texto">
                    <Migas items={[{ texto: 'Inicio', to: '/' }, { texto: 'Nuestra historia' }]} />
                    <p className="etiqueta historia__eyebrow">Nuestra historia</p>
                    <h1 className="historia__titulo">
                        Ropa hecha <span className="cursiva">para quedarse</span>
                    </h1>
                    <p className="historia__bajada">
                        Hibia nació en 2019 en un pequeño taller del centro de Tucumán, con una idea simple: hacer pocas prendas,
                        con buenas telas y talles reales, que se usen durante años y no solo una temporada.
                    </p>
                </div>
                <ImagenProducto src={fotos.portada} alt="Taller de Hibia" proporcion="4 / 3" className="historia__portada-foto" />
            </section>

            <Manifiesto eyebrow="Cómo trabajamos">
                Diseñamos en Tucumán, cortamos en talleres locales y <span className="cursiva">elegimos cada tela</span> por
                cómo se siente y cómo envejece.
            </Manifiesto>

            {/* Pilares */}
            <section className="contenedor historia__pilares" aria-label="Lo que nos importa">
                {pilares.map((pilar, i) => (
                    <div key={pilar.titulo} className="historia__pilar">
                        <span className="historia__indice">[{String(i + 1).padStart(2, '0')}]</span>
                        <h2 className="historia__pilar-titulo">{pilar.titulo}</h2>
                        <p>{pilar.texto}</p>
                    </div>
                ))}
            </section>

            <div className="contenedor historia__fotos">
                <ImagenProducto src={fotos.taller} alt="Prendas en el taller" proporcion="4 / 5" />
                <ImagenProducto src={fotos.vestido} alt="Vestido Lucca de lino" proporcion="4 / 5" />
            </div>

            {/* Paso a paso */}
            <section className="contenedor historia__seccion" aria-labelledby="titulo-hitos">
                <h2 id="titulo-hitos" className="historia__subtitulo">Paso <span className="cursiva">a paso</span></h2>
                <ol className="historia__hitos">
                    {hitos.map((hito) => (
                        <li key={hito.anio} className="historia__hito">
                            <p className="historia__anio">{hito.anio}</p>
                            <p className="etiqueta historia__hito-titulo">{hito.titulo}</p>
                            <p className="historia__hito-texto">{hito.texto}</p>
                        </li>
                    ))}
                </ol>
            </section>

            {/* Locales */}
            <section id="locales" className="contenedor historia__seccion historia__locales" aria-labelledby="titulo-locales">
                <div className="historia__locales-encabezado">
                    <h2 id="titulo-locales" className="historia__subtitulo">Nuestros <span className="cursiva">locales</span></h2>
                    <p>Retirá tus compras online gratis en cualquiera de ellos.</p>
                </div>

                <div className="historia__locales-grilla">
                    <ul className="historia__lista-locales">
                        {locales.map((l, i) => (
                            <li key={l.nombre}>
                                <button
                                    type="button"
                                    className={`historia__local ${i === elegido ? 'historia__local--elegido' : ''}`}
                                    aria-pressed={i === elegido}
                                    onClick={() => setElegido(i)}
                                >
                                    <span>
                                        <span className="historia__local-nombre">{l.nombre}</span>
                                        <span className="historia__local-direccion">{l.direccion} · {l.zona}</span>
                                    </span>
                                    {i === elegido
                                        ? <span className="historia__local-punto" aria-hidden="true" />
                                        : <Icono nombre="flechaDer" tamanio={14} />}
                                </button>
                            </li>
                        ))}
                    </ul>

                    <div className="historia__local-detalle">
                        <div className="historia__mapa">
                            {/* key: al elegir otro local se carga el mapa de nuevo */}
                            <iframe
                                key={local.nombre}
                                src={mapa}
                                title={`Mapa del local ${local.nombre}`}
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>

                        <dl className="historia__local-datos">
                            <div>
                                <dt className="etiqueta">Dirección</dt>
                                <dd>{local.direccion}<br />{local.zona}</dd>
                            </div>
                            <div>
                                <dt className="etiqueta">Horario</dt>
                                <dd>{local.horario[0]}<br />{local.horario[1]}</dd>
                            </div>
                            <div>
                                <dt className="etiqueta">Contacto</dt>
                                <dd>{local.telefono}<br />Retiro gratis de compras online</dd>
                            </div>
                        </dl>

                        <div className="historia__local-links">
                            <a href={comoLlegar} target="_blank" rel="noreferrer" className="etiqueta historia__como-llegar">
                                Cómo llegar <Icono nombre="flechaDer" tamanio={12} />
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
