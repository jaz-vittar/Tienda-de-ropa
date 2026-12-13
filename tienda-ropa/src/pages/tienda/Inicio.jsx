import { Link } from 'react-router-dom';
import SliderInicio from '../../components/tienda/SliderInicio';
import CategoriasDestacadas from '../../components/tienda/CategoriasDestacadas';
import CarruselProductos from '../../components/tienda/CarruselProductos';
import TarjetaProducto from '../../components/tienda/TarjetaProducto';
import BannerColeccion from '../../components/tienda/BannerColeccion';
import Manifiesto from '../../components/tienda/Manifiesto';
import Beneficios from '../../components/tienda/Beneficios';
import { TarjetasCargando } from '../../components/tienda/TarjetaCargando';
import { catalogo, useApi } from '../../api';
import '../../styles/paginas/inicio.css';

// ── Contenido fijo (los productos llegan de la API: GET /inicio) ──────
// imagen: una foto, o varias (en compu se ven lado a lado; en celular, la primera).

const slides = [
    {
        id: 'verano',
        imagen: ['/img/productos/vestidos/vestido-halter/blanco-1.jpg', '/img/productos/vestidos/vestido-halter/blanco-3.jpg', '/img/productos/vestidos/vestido-halter/blanco-2.jpg'],
        eyebrow: 'Primavera · Verano 27',
        titulo: <>Días <span className="cursiva">de sol</span></>,
        link: { texto: 'Ver colección', to: '/novedades' },
    },
    {
        id: 'saten',
        imagen: ['/img/productos/vestidos/mono-largo-fajin/bordo-1.jpg', '/img/productos/vestidos/mono-largo-fajin/bordo-2.jpg', '/img/productos/vestidos/mono-largo-fajin/bordo-4.jpg'],
        eyebrow: 'Edición de fiesta',
        titulo: <>Noches <span className="cursiva">de satén</span></>,
        link: { texto: 'Descubrir', to: '/vestidos/fiesta' },
    },
    {
        id: 'sastreria',
        imagen: ['/img/productos/sastreria/blazer-corvus/ladrillo-2.webp', '/img/productos/sastreria/blazer-corvus/esmeralda-1.jpg', '/img/productos/sastreria/blazer-corvus/esmeralda-3.jpg'],
        eyebrow: 'Oficina y ocasiones',
        titulo: <>Sastrería <span className="cursiva">a medida</span></>,
        link: { texto: 'Ver sastrería', to: '/sastreria' },
    },
];

const categorias = [
    { texto: 'Vestidos', to: '/vestidos' },
    { texto: 'Sastrería', to: '/sastreria' },
    { texto: 'Tejidos', to: '/tejidos' },
    { texto: 'Camisas', to: '/camisas' },
    { texto: 'Accesorios', to: '/accesorios' },
];

const banners = [
    { id: 'saten', eyebrow: 'Edición de fiesta', titulo: 'Noches de satén', tituloMobile: <>Noches <span className="cursiva">de satén</span></>, to: '/vestidos/fiesta', imagen: '/img/productos/vestidos/vestido-asimetrico-satinado/rojo-2.jpg' },
    { id: 'sastreria', eyebrow: 'Oficina y ocasiones', titulo: 'Sastrería', tituloMobile: 'Sastrería', to: '/sastreria', imagen: '/img/productos/sastreria/blazer-lagos/negro-2.jpg' },
];

// ──────────────────────────────────────────────────────────────────

export default function Inicio() {
    // Recién llegados = novedades · Los más elegidos = destacados
    const { datos, error } = useApi(() => catalogo.inicio(), []);

    // Mientras cargan: tarjetas en gris. Si la API falla, la sección no se muestra.
    const tarjetas = (lista) => (lista
        ? lista.map((producto) => <TarjetaProducto key={producto.slug} producto={producto} />)
        : <TarjetasCargando cantidad={4} />);

    return (
        <div className="inicio">
            <SliderInicio slides={slides} />

            {/* Escritorio: categorías numeradas. Celular: chips que se deslizan */}
            <div className="solo-desktop">
                <CategoriasDestacadas categorias={categorias} />
            </div>
            <nav className="inicio__chips solo-mobile" aria-label="Categorías">
                <Link to="/novedades" className="chip chip--activo">Novedades</Link>
                {categorias.map((c) => (
                    <Link key={c.to} to={c.to} className="chip">{c.texto}</Link>
                ))}
            </nav>

            {!error && (
                <div className="contenedor inicio__seccion inicio__recien">
                    <CarruselProductos
                        titulo={<>Recién <span className="cursiva">llegados</span></>}
                        verTodo="/novedades"
                    >
                        {tarjetas(datos?.novedades)}
                    </CarruselProductos>
                </div>
            )}

            <section className="contenedor inicio__banners" aria-label="Colecciones">
                {banners.map((b) => (
                    <div key={b.id}>
                        <div className="solo-desktop">
                            <BannerColeccion imagen={b.imagen} eyebrow={b.eyebrow} titulo={b.titulo} to={b.to} />
                        </div>
                        <div className="solo-mobile">
                            <BannerColeccion imagen={b.imagen} titulo={b.tituloMobile} to={b.to} variante="tarjeta" />
                        </div>
                    </div>
                ))}
            </section>

            <Manifiesto enlace={{ texto: 'Conocé la historia', to: '/historia' }}>
                Fibras naturales, talles reales y prendas <span className="cursiva">pensadas para quedarse</span> en
                tu placard más de una temporada.
            </Manifiesto>

            {!error && (
                <div className="contenedor inicio__seccion inicio__elegidos">
                    <CarruselProductos
                        titulo={<>Los más <span className="cursiva">elegidos</span></>}
                        verTodo="/mas-vendidos"
                    >
                        {tarjetas(datos?.destacados)}
                    </CarruselProductos>
                </div>
            )}

            <div className="contenedor inicio__beneficios">
                <Beneficios />
            </div>
        </div>
    );
}
