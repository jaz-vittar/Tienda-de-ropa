import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useBolsa } from '../../hooks/useBolsa';
import Migas from '../../components/ui/Migas';
import Icono from '../../components/ui/Icono';
import Galeria from '../../components/tienda/Galeria';
import InfoProducto from '../../components/tienda/InfoProducto';
import GuiaTalles from '../../components/tienda/GuiaTalles';
import CarruselProductos from '../../components/tienda/CarruselProductos';
import TarjetaProducto from '../../components/tienda/TarjetaProducto';
import NoEncontrada from './NoEncontrada';
import { buscarPorSlug, categorias, coloresHex, productos, stockDeTalle } from '../../datos/catalogo';
import { aSlug } from '../../utils/formato';
import '../../styles/paginas/producto.css';

// Composición y cuidados según la tela (texto de ejemplo)
const cuidados = {
    'Lino': '100% lino. Lavar a mano o en lavarropas con agua fría. Planchar a temperatura media.',
    'Velvet': '92% poliéster, 8% elastano. Lavar a mano con agua fría. No usar secadora.',
    'Seda': '100% seda. Limpieza en seco. Planchar del revés a baja temperatura.',
    'Algodón': '100% algodón. Lavar en lavarropas con agua fría. No usar lavandina.',
    'Crepe': '100% viscosa. Lavar a mano con agua fría. Secar a la sombra.',
    'Lana fría': '98% lana, 2% elastano. Limpieza en seco.',
    'Lana merino': '100% lana merino. Lavar a mano con agua fría y secar en horizontal.',
    'Cuero': 'Cuero vacuno. Limpiar con paño seco. Guardar en su bolsa de tela.',
    'Bronce': 'Bronce bañado en oro. Evitar el contacto con agua y perfumes.',
    'Paja': 'Paja natural. Limpiar con paño seco. No mojar.',
    'Satén': '97% poliéster, 3% elastano. Lavar a mano con agua fría. Planchar del revés a baja temperatura.',
    'Punto': '80% viscosa, 20% poliamida. Lavar a mano con agua fría y secar en horizontal.',
    'Crochet': '100% algodón tejido a mano. Lavar a mano con agua fría y secar en horizontal.',
    'Lana': '80% lana, 20% poliamida. Lavar a mano con agua fría y secar en horizontal.',
    'Gamuza': 'Gamuza sintética. Limpiar con cepillo suave. No lavar en lavarropas.',
    'Metal': 'Metal con baño de rodio. Evitar el contacto con agua y perfumes.',
    'Resina': 'Resina y metal bañado en oro. Limpiar con paño seco.',
};


// Arma lo que necesita InfoProducto a partir del catálogo
function armarFicha(producto) {
    // "Vestido midi de lino" -> Vestido midi <cursiva>de lino</cursiva>
    const corte = producto.nombre.indexOf(' de ');
    const palabras = producto.nombre.split(' ');
    const [normal, cursiva] = corte > 0
        ? [producto.nombre.slice(0, corte), producto.nombre.slice(corte + 1)]
        : [palabras.slice(0, -1).join(' '), palabras.at(-1)];

    const variantes = Object.fromEntries(producto.colores.map((color) => [
        color,
        producto.talles.map((talle) => ({ talle, stock: stockDeTalle(producto, talle) })),
    ]));

    return {
        ...producto,
        titulo: <>{normal} <span className="cursiva">{cursiva}</span></>,
        colores: producto.colores.map((nombre) => ({ nombre, hex: coloresHex[nombre] ?? '#DDD' })),
        variantes,
        descripcion: producto.descripcion ?? `${producto.nombre} confeccionado en ${producto.tela.toLowerCase()}, de calce cómodo y terminaciones a mano.`,
        composicion: cuidados[producto.tela] ?? 'Consultá las indicaciones de la etiqueta.',
    };
}

// /producto/:slug
export default function Producto() {
    const { slug } = useParams();
    const producto = buscarPorSlug(slug);

    if (!producto) return <NoEncontrada />;

    // key: al pasar a otro producto (ej: desde "Completá el look") se reinician color, talle y galería
    return <FichaProducto key={slug} producto={producto} />;
}

function FichaProducto({ producto }) {
    const { agregar: agregarABolsa } = useBolsa();
    const [favoritos, setFavoritos] = useState(() => new Set());
    const [guiaAbierta, setGuiaAbierta] = useState(false);
    const [color, setColor] = useState(producto.color);

    const ficha = armarFicha(producto);

    const alternarFavorito = (prod) => {
        setFavoritos((prev) => {
            const nuevos = new Set(prev);
            if (nuevos.has(prod.slug)) nuevos.delete(prod.slug);
            else nuevos.add(prod.slug);
            return nuevos;
        });
    };
    const esFavorito = favoritos.has(producto.slug);

    const agregar = ({ color, talle, cantidad }) => {
        const variante = ficha.variantes[color].find((v) => v.talle === talle);
        agregarABolsa({
            id: `${producto.slug}|${color}|${talle}`,
            slug: producto.slug,
            nombre: producto.nombre,
            color,
            talle,
            precio: producto.precio,
            precioOferta: producto.precioOferta,
            stock: variante?.stock,
            imagen: producto.fotos[color]?.[0] ?? producto.imagen,
        }, cantidad);
    };

    // Migas: Inicio / Vestidos / Midi
    const claveCategoria = producto.categorias[0];
    const categoria = categorias[claveCategoria];
    const subcategoria = categoria.subcategorias.find((s) => producto.subcategorias[0] === aSlug(s));
    const migas = [{ texto: 'Inicio', to: '/' }, { texto: categoria.titulo, to: `/${claveCategoria}` }];
    if (subcategoria) migas.push({ texto: subcategoria, to: `/${claveCategoria}/${producto.subcategorias[0]}` });
    else migas.push({ texto: producto.nombre });

    // Completá el look: accesorios (o, si estás viendo un accesorio, prendas nuevas)
    const esAccesorio = producto.categorias.includes('accesorios');
    const look = productos
        .filter((p) => p.slug !== producto.slug && (esAccesorio ? p.nuevo && !p.categorias.includes('accesorios') : p.categorias.includes('accesorios')))
        .slice(0, 6);

    const calzado = producto.subcategorias.includes('calzado');
    const talleUnico = producto.talles.length === 1 && producto.talles[0] === 'Único';

    return (
        <div className="producto">
            <div className="producto__principal">
                {/* key: al cambiar de color se muestran las fotos de ese color desde la primera */}
                <Galeria key={color} imagenes={producto.fotos[color] ?? producto.imagenes} nombre={`${producto.nombre} ${color.toLowerCase()}`}>
                    {/* En celular el badge y el corazón van arriba de la foto */}
                    {producto.agotado
                        ? <span className="badge badge--agotado producto__badge solo-mobile">Agotado</span>
                        : producto.nuevo && <span className="badge badge--nuevo producto__badge solo-mobile">Nuevo</span>}
                    <button
                        type="button"
                        className={`producto__favorito solo-mobile ${esFavorito ? 'activo' : ''}`}
                        aria-pressed={esFavorito}
                        aria-label={esFavorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                        onClick={() => alternarFavorito(producto)}
                    >
                        <Icono nombre="corazon" tamanio={18} />
                    </button>
                </Galeria>

                <div className="producto__info">
                    <div className="solo-desktop">
                        <Migas items={migas} />
                    </div>
                    <InfoProducto
                        producto={ficha}
                        favorito={esFavorito}
                        onFavorito={() => alternarFavorito(producto)}
                        onAgregar={agregar}
                        onGuiaTalles={talleUnico ? undefined : () => setGuiaAbierta(true)}
                        onColor={setColor}
                    />
                </div>
            </div>

            {look.length > 0 && (
                <CarruselProductos
                    className="producto__look"
                    titulo={<>Completá <span className="cursiva">el look</span></>}
                    verTodo={esAccesorio ? '/novedades' : '/accesorios'}
                    textoVerTodo={esAccesorio ? 'Ver novedades' : 'Ver accesorios'}
                >
                    {look.map((p) => (
                        <TarjetaProducto
                            key={p.slug}
                            producto={p}
                            favorito={favoritos.has(p.slug)}
                            onFavorito={alternarFavorito}
                        />
                    ))}
                </CarruselProductos>
            )}

            <GuiaTalles abierta={guiaAbierta} onCerrar={() => setGuiaAbierta(false)} tipo={calzado ? 'calzado' : 'ropa'} />
        </div>
    );
}
