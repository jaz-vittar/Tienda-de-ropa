import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useBolsa } from '../../hooks/useBolsa';
import { useFavoritos } from '../../hooks/useFavoritos';
import Migas from '../../components/ui/Migas';
import Icono from '../../components/ui/Icono';
import Galeria from '../../components/tienda/Galeria';
import InfoProducto from '../../components/tienda/InfoProducto';
import GuiaTalles from '../../components/tienda/GuiaTalles';
import CarruselProductos from '../../components/tienda/CarruselProductos';
import TarjetaProducto from '../../components/tienda/TarjetaProducto';
import { ErrorCarga } from '../../components/tienda/TarjetaCargando';
import NoEncontrada from './NoEncontrada';
import { categorias, buscarPorSlug } from '../../datos/catalogo';
import { catalogo, useApi } from '../../api';
import { aSlug } from '../../utils/formato';
import '../../styles/paginas/producto.css';

// Arma lo que necesita InfoProducto a partir del producto de la API (GET /productos/:slug)
function armarFicha(producto) {
    // "Vestido midi de lino" -> Vestido midi <cursiva>de lino</cursiva>
    const corte = producto.nombre.indexOf(' de ');
    const palabras = producto.nombre.split(' ');
    const [normal, cursiva] = corte > 0
        ? [producto.nombre.slice(0, corte), producto.nombre.slice(corte + 1)]
        : [palabras.slice(0, -1).join(' '), palabras.at(-1)];

    // stock: { 'Negro|S': 3 } -> variantes: { Negro: [{ talle: 'S', stock: 3 }] }
    const variantes = Object.fromEntries(producto.colores.map(({ nombre }) => [
        nombre,
        producto.talles.map((talle) => ({ talle, stock: producto.stock[`${nombre}|${talle}`] ?? 0 })),
    ]));

    return {
        ...producto,
        titulo: <>{normal} <span className="cursiva">{cursiva}</span></>,
        variantes,
        agotado: Object.values(producto.stock).every((n) => n === 0),
        // Descripción + lo que manda el back (composición, cuidados, envíos y cambios)
        detalles: [
            { titulo: 'Descripción', contenido: producto.descripcion },
            ...(producto.detalles ?? []).map((d) => ({ titulo: d.titulo, contenido: d.texto })),
        ],
    };
}

// /producto/:slug
export default function Producto() {
    const { slug } = useParams();
    const { datos: producto, error, recargar } = useApi(() => catalogo.producto(slug), [slug]);

    if (error?.status === 404) return <NoEncontrada />;
    if (error) return <div className="contenedor producto__error"><ErrorCarga error={error} onReintentar={recargar} titulo="No pudimos cargar el producto" /></div>;
    // Mientras carga (o si quedó el de antes al pasar a otro): foto y textos en gris
    if (!producto || producto.slug !== slug) return <FichaCargando />;

    // key: al pasar a otro producto (ej: desde "También te puede gustar") se reinician color, talle y galería
    return <FichaProducto key={slug} producto={producto} />;
}

function FichaCargando() {
    return (
        <div className="producto" aria-busy="true">
            <div className="producto__principal">
                <Galeria imagenes={[null]} nombre="Cargando producto" />
                <div className="producto__info tarjeta-cargando" aria-hidden="true">
                    <div className="tarjeta-cargando__linea tarjeta-cargando__linea--corta" />
                    <div className="tarjeta-cargando__linea producto__cargando-titulo" />
                    <div className="tarjeta-cargando__linea tarjeta-cargando__linea--corta" />
                </div>
            </div>
        </div>
    );
}

// Migas: Inicio / Vestidos / Midi. La subcategoría sale del catálogo del front (la API manda solo la principal).
function armarMigas(producto) {
    const local = buscarPorSlug(producto.slug);
    const clave = local?.categorias[0] ?? producto.categoria?.slug;
    const categoria = categorias[clave];
    if (!categoria) return [{ texto: 'Inicio', to: '/' }, { texto: producto.nombre }];

    const migas = [{ texto: 'Inicio', to: '/' }, { texto: categoria.titulo, to: `/${clave}` }];
    const sub = categoria.subcategorias.find((s) => local?.subcategorias[0] === aSlug(s));
    if (sub) migas.push({ texto: sub, to: `/${clave}/${aSlug(sub)}` });
    else migas.push({ texto: producto.nombre });
    return migas;
}

function FichaProducto({ producto }) {
    const { agregar: agregarABolsa } = useBolsa();
    const { esFavorito, alternar } = useFavoritos();
    const [guiaAbierta, setGuiaAbierta] = useState(false);
    const [color, setColor] = useState(producto.colores[0]?.nombre);

    const ficha = armarFicha(producto);
    const favorito = esFavorito(producto);
    // Para la lista de favoritos alcanza con lo del listado (como lo manda GET /cuenta/favoritos)
    const alternarFavorito = () => alternar({
        id: producto.id, slug: producto.slug, nombre: producto.nombre, precio: producto.precio,
        precioOferta: producto.precioOferta, imagen: producto.imagen, nuevo: producto.nuevo,
        ultimasUnidades: producto.ultimasUnidades, sinStock: producto.sinStock,
    });

    // La bolsa guarda productoId: lo usa el checkout para crear el pedido
    const agregar = ({ color: elegido, talle, cantidad }) => {
        const variante = ficha.variantes[elegido].find((v) => v.talle === talle);
        agregarABolsa({
            id: `${producto.slug}|${elegido}|${talle}`,
            productoId: producto.id,
            slug: producto.slug,
            nombre: producto.nombre,
            color: elegido,
            talle,
            precio: producto.precio,
            precioOferta: producto.precioOferta,
            stock: variante?.stock,
            imagen: producto.fotos?.[elegido]?.[0] ?? producto.imagen,
        }, cantidad);
    };

    const talleUnico = producto.talles.length === 1 && producto.talles[0] === 'Único';
    const fotos = producto.fotos?.[color]?.length ? producto.fotos[color] : producto.imagenes;

    return (
        <div className="producto">
            <div className="producto__principal">
                {/* key: al cambiar de color se muestran las fotos de ese color desde la primera */}
                <Galeria key={color} imagenes={fotos} nombre={`${producto.nombre} ${color?.toLowerCase() ?? ''}`}>
                    {/* En celular el badge y el corazón van arriba de la foto */}
                    {ficha.agotado
                        ? <span className="badge badge--agotado producto__badge solo-mobile">Agotado</span>
                        : producto.nuevo && <span className="badge badge--nuevo producto__badge solo-mobile">Nuevo</span>}
                    <button
                        type="button"
                        className={`producto__favorito solo-mobile ${favorito ? 'activo' : ''}`}
                        aria-pressed={favorito}
                        aria-label={favorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                        onClick={alternarFavorito}
                    >
                        <Icono nombre="corazon" tamanio={18} />
                    </button>
                </Galeria>

                <div className="producto__info">
                    <div className="solo-desktop">
                        <Migas items={armarMigas(producto)} />
                    </div>
                    <InfoProducto
                        producto={ficha}
                        favorito={favorito}
                        onFavorito={alternarFavorito}
                        onAgregar={agregar}
                        onGuiaTalles={talleUnico ? undefined : () => setGuiaAbierta(true)}
                        onColor={setColor}
                    />
                </div>
            </div>

            {producto.relacionados?.length > 0 && (
                <CarruselProductos
                    className="producto__look"
                    titulo={<>También te <span className="cursiva">puede gustar</span></>}
                    verTodo={producto.categoria ? `/${producto.categoria.slug}` : '/novedades'}
                    textoVerTodo={producto.categoria ? `Ver ${producto.categoria.nombre.toLowerCase()}` : 'Ver novedades'}
                >
                    {producto.relacionados.map((p) => <TarjetaProducto key={p.slug} producto={p} />)}
                </CarruselProductos>
            )}

            <GuiaTalles abierta={guiaAbierta} onCerrar={() => setGuiaAbierta(false)} tipo="ropa" />
        </div>
    );
}
