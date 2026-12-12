import { useState } from 'react';
import { Link } from 'react-router-dom';
import SliderInicio from '../../components/tienda/SliderInicio';
import CategoriasDestacadas from '../../components/tienda/CategoriasDestacadas';
import CarruselProductos from '../../components/tienda/CarruselProductos';
import TarjetaProducto from '../../components/tienda/TarjetaProducto';
import BannerColeccion from '../../components/tienda/BannerColeccion';
import Manifiesto from '../../components/tienda/Manifiesto';
import Beneficios from '../../components/tienda/Beneficios';
import '../../styles/paginas/inicio.css';

// ── Datos de ejemplo ──────────────────────────────────────────────
// TODO: reemplazar por lo que devuelva el back. Las imágenes van en "imagen"
// (mientras estén en null se ve el fondo de espera).

const slides = [
    {
        id: 'lino',
        imagen: null,
        eyebrow: 'Primavera · Verano 27',
        titulo: <>Florecer <span className="cursiva">en lino</span></>,
        link: { texto: 'Ver colección', to: '/novedades' },
    },
    {
        id: 'velvet',
        imagen: null,
        eyebrow: 'Edición de fiesta',
        titulo: <>Noches <span className="cursiva">de velvet</span></>,
        link: { texto: 'Descubrir', to: '/vestidos' },
    },
    {
        id: 'sastreria',
        imagen: null,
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

const recienLlegados = [
    { slug: 'vestido-midi-velvet', nombre: 'Vestido midi velvet', precio: 205000, nuevo: true, imagen: null },
    { slug: 'blazer-cruzado-marfil', nombre: 'Blazer cruzado marfil', precio: 264000, nuevo: true, imagen: null },
    { slug: 'vestido-midi-de-lino', nombre: 'Vestido midi de lino', precio: 189000, nuevo: true, imagen: null },
    { slug: 'pantalon-palazzo-navy', nombre: 'Pantalón palazzo navy', precio: 172000, precioOferta: 137600, imagen: null },
    { slug: 'aros-dorados', nombre: 'Aros dorados', precio: 34000, nuevo: true, imagen: null },
];

const masElegidos = [
    { slug: 'sweater-trenzado', nombre: 'Sweater trenzado', precio: 132000, imagen: null },
    { slug: 'pollera-midi-arena', nombre: 'Pollera midi arena', precio: 140000, precioOferta: 98000, imagen: null },
    { slug: 'cartera-cuero-trenzado', nombre: 'Cartera de cuero trenzado', precio: 156000, imagen: null },
    { slug: 'sandalias-velvet', nombre: 'Sandalias velvet', precio: 142000, imagen: null },
];

const banners = [
    { id: 'velvet', eyebrow: 'Edición de fiesta', titulo: 'Noches de velvet', tituloMobile: <>Noches <span className="cursiva">de velvet</span></>, to: '/vestidos', imagen: null },
    { id: 'sastreria', eyebrow: 'Oficina y ocasiones', titulo: 'Sastrería', tituloMobile: 'Sastrería', to: '/sastreria', imagen: null },
];

// ──────────────────────────────────────────────────────────────────

export default function Inicio() {
    // TODO: los favoritos se van a guardar en la cuenta; por ahora quedan en la página
    const [favoritos, setFavoritos] = useState(() => new Set());

    const alternarFavorito = (producto) => {
        setFavoritos((prev) => {
            const nuevos = new Set(prev);
            if (nuevos.has(producto.slug)) nuevos.delete(producto.slug);
            else nuevos.add(producto.slug);
            return nuevos;
        });
    };

    const tarjeta = (producto) => (
        <TarjetaProducto
            key={producto.slug}
            producto={producto}
            favorito={favoritos.has(producto.slug)}
            onFavorito={alternarFavorito}
        />
    );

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

            <div className="contenedor inicio__seccion inicio__recien">
                <CarruselProductos
                    titulo={<>Recién <span className="cursiva">llegados</span></>}
                    verTodo="/novedades"
                >
                    {recienLlegados.map(tarjeta)}
                </CarruselProductos>
            </div>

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

            <div className="contenedor inicio__seccion inicio__elegidos">
                <CarruselProductos
                    titulo={<>Los más <span className="cursiva">elegidos</span></>}
                    verTodo="/mas-vendidos"
                >
                    {masElegidos.map(tarjeta)}
                </CarruselProductos>
            </div>

            <div className="contenedor inicio__beneficios">
                <Beneficios />
            </div>
        </div>
    );
}
