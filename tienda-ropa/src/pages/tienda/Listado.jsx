import { useState } from 'react';
import { useParams } from 'react-router-dom';
import Migas from '../../components/ui/Migas';
import EstadoVacio from '../../components/ui/EstadoVacio';
import TarjetaProducto from '../../components/tienda/TarjetaProducto';
import ListaSubcategorias from '../../components/tienda/ListaSubcategorias';
import FiltrosActivos from '../../components/tienda/FiltrosActivos';
import OrdenarPor from '../../components/tienda/OrdenarPor';
import SelectorVista from '../../components/tienda/SelectorVista';
import VerMas from '../../components/tienda/VerMas';
import PanelFiltros, { BotonFiltros } from '../../components/tienda/PanelFiltros';
import { TarjetasCargando, ErrorCarga } from '../../components/tienda/TarjetaCargando';
import NoEncontrada from './NoEncontrada';
import { aSlug } from '../../utils/formato';
import { categorias, categoriasMujer, productosDeCategoria } from '../../datos/catalogo';
import { catalogo, slugCategoria, useApi } from '../../api';
import '../../styles/paginas/listado.css';

// Orden de los talles en el panel de filtros
const ordenTalles = ['XS', 'S', 'M', 'L', 'XL', '36', '37', '38', '39', '40', 'Único'];

const porTanda = 12; // cuántas prendas suma cada "Ver más"

// Orden: el valor del front y cómo se llama en la API
const ordenes = [
    { valor: 'nuevos', texto: 'Más nuevos', api: 'nuevos' },
    { valor: 'precio-asc', texto: 'Menor precio', api: 'precio_asc' },
    { valor: 'precio-desc', texto: 'Mayor precio', api: 'precio_desc' },
];

// /mujer no es una categoría de la API: se piden las de ropa (todas sus páginas), se juntan sin
// repetir (hay prendas que están en dos, como los pantalones de sastrería) y se ordenan acá.
async function todaLaRopa({ orden, ...filtros }) {
    const deUna = async (categoria) => {
        const lista = [];
        for (let pagina = 1, paginas = 1; pagina <= paginas; pagina += 1) {
            const respuesta = await catalogo.productos({ ...filtros, categoria, orden, pagina, porPagina: 48 });
            lista.push(...respuesta.productos);
            paginas = respuesta.paginas;
        }
        return lista;
    };
    const listas = await Promise.all(categoriasMujer.map(deUna));
    const productos = [...new Map(listas.flat().map((pr) => [pr.id, pr])).values()];
    const precio = (pr) => pr.precioOferta ?? pr.precio;
    const comparar = {
        precio_asc: (a, b) => precio(a) - precio(b) || a.id - b.id,
        precio_desc: (a, b) => precio(b) - precio(a) || a.id - b.id,
    }[orden] ?? ((a, b) => Number(b.nuevo) - Number(a.nuevo) || b.id - a.id); // nuevos primero
    return { productos: productos.sort(comparar), total: productos.length };
}

// /mujer, /vestidos, /vestidos/midi, /novedades, /sale...
export default function Listado() {
    const { categoria, subcategoria } = useParams();
    const datos = categorias[categoria];
    const sub = datos?.subcategorias.find((s) => aSlug(s) === subcategoria);

    // URL que no es una categoría (o subcategoría que no existe) -> 404
    if (!datos || (subcategoria && !sub)) return <NoEncontrada />;

    // key: al cambiar de categoría o subcategoría arrancan de cero los filtros y el "Ver más"
    return <ListadoCategoria key={`${categoria}/${subcategoria ?? ''}`} clave={categoria} datos={datos} subcategoria={sub} />;
}

function ListadoCategoria({ clave, datos, subcategoria }) {
    const [seleccion, setSeleccion] = useState({});
    const [orden, setOrden] = useState('nuevos');
    const [columnas, setColumnas] = useState(4);
    const [mostrados, setMostrados] = useState(porTanda);
    const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);

    // Opciones de filtro: los talles y colores que hay en esta categoría (salen del catálogo del front,
    // que es el mismo con el que se cargó la base). Dentro de un grupo alcanza con una opción.
    const base = productosDeCategoria(clave).filter((pr) => !subcategoria || pr.subcategorias.includes(aSlug(subcategoria)));
    const opciones = (campo) => [...new Set(base.flatMap((pr) => pr[campo]))];
    const grupos = [
        { clave: 'talles', titulo: 'Talle', opciones: opciones('talles').sort((a, b) => ordenTalles.indexOf(a) - ordenTalles.indexOf(b)) },
        { clave: 'colores', titulo: 'Color', opciones: opciones('colores').sort() },
    ];

    // Productos de la API (GET /productos). "Ver más" pide la misma lista, pero más larga.
    const filtros = {
        categoria: slugCategoria(clave, subcategoria && aSlug(subcategoria)),
        talle: seleccion.talles,
        color: seleccion.colores,
        orden: ordenes.find((o) => o.valor === orden)?.api,
        porPagina: mostrados,
    };
    // En /mujer llega toda la lista de una vez: "Ver más" solo muestra más, sin volver a pedirla
    const esMujer = clave === 'mujer';
    const filtrosRopa = { talle: filtros.talle, color: filtros.color, orden: filtros.orden };
    const { datos: respuesta, cargando, error, recargar } = useApi(
        () => (esMujer ? todaLaRopa(filtrosRopa) : catalogo.productos(filtros)),
        [JSON.stringify(esMujer ? filtrosRopa : filtros)],
    );
    const productos = (respuesta?.productos ?? []).slice(0, mostrados);
    const total = respuesta?.total ?? 0;

    // Chips de filtros activos: "Talle M", "Lino", "Bordó"
    const activos = Object.entries(seleccion).flatMap(([campo, elegidas]) =>
        elegidas.map((valor) => ({ id: `${campo}-${valor}`, campo, valor, texto: campo === 'talles' ? `Talle ${valor}` : valor })));

    const cambiarFiltros = (nueva) => {
        setSeleccion(nueva);
        setMostrados(porTanda);
    };
    const quitarFiltro = ({ campo, valor }) =>
        cambiarFiltros({ ...seleccion, [campo]: seleccion[campo].filter((v) => v !== valor) });
    const limpiarFiltros = () => cambiarFiltros({});
    const cambiarOrden = (nuevo) => {
        setOrden(nuevo);
        setMostrados(porTanda);
    };

    const url = `/${clave}`;
    const migas = [{ texto: 'Inicio', to: '/' }, { texto: datos.titulo, to: url }];
    if (subcategoria) migas.push({ texto: subcategoria });

    const subcategorias = esMujer
        ? [{ texto: 'Ver todo', to: url }, ...categoriasMujer.map((c) => ({ texto: categorias[c].titulo, to: `/${c}` }))]
        : datos.subcategorias.length > 0
        ? [{ texto: 'Ver todo', to: url }, ...datos.subcategorias.map((s) => ({ texto: s, to: `${url}/${aSlug(s)}` }))]
        : [];

    return (
        <div className="listado">
            <aside className="listado__lateral">
                <Migas items={migas} />
                {/* --letras: el tamaño se ajusta para que palabras largas (Accesorios) entren en el lateral */}
                <h1 className="listado__titulo" style={{ '--letras': (subcategoria ?? datos.titulo).length }}>
                    {subcategoria ?? datos.titulo}
                </h1>
                <p className="listado__cantidad">
                    {respuesta ? `${total} ${total === 1 ? 'prenda' : 'prendas'}` : '\u00a0'}
                </p>

                {subcategorias.length > 0 && (
                    <nav className="listado__subcategorias" aria-label={`Categorías de ${datos.titulo}`}>
                        <ListaSubcategorias items={subcategorias} />
                    </nav>
                )}

                <div className="listado__herramientas">
                    <BotonFiltros cantidad={activos.length} onClick={() => setFiltrosAbiertos(true)} />
                    <div className="solo-mobile">
                        <OrdenarPor valor={orden} onCambiar={cambiarOrden} opciones={ordenes} />
                    </div>
                </div>

                <div className="solo-desktop">
                    <SelectorVista valor={columnas} onCambiar={setColumnas} />
                </div>
            </aside>

            <section className="listado__contenido" aria-label="Productos">
                <div className="listado__barra">
                    <FiltrosActivos filtros={activos} onQuitar={quitarFiltro} onLimpiar={limpiarFiltros} />
                    <div className="listado__ordenar solo-desktop">
                        <OrdenarPor valor={orden} onCambiar={cambiarOrden} opciones={ordenes} />
                    </div>
                </div>

                {error && !respuesta ? (
                    <ErrorCarga error={error} onReintentar={recargar} />
                ) : !respuesta ? (
                    <div className={`listado__grilla listado__grilla--${columnas}`} style={{ '--columnas': columnas }}>
                        <TarjetasCargando cantidad={Math.min(columnas * 2, porTanda)} />
                    </div>
                ) : productos.length > 0 ? (
                    <>
                        <div className={`listado__grilla listado__grilla--${columnas}`} style={{ '--columnas': columnas }}>
                            {productos.map((producto) => (
                                <TarjetaProducto key={producto.slug} producto={producto} />
                            ))}
                        </div>
                        <VerMas
                            mostrados={productos.length}
                            total={total}
                            cargando={cargando}
                            onVerMas={() => setMostrados((n) => n + porTanda)}
                        />
                    </>
                ) : (
                    <EstadoVacio icono="buscar" titulo="Sin resultados" texto="No hay prendas con estos filtros. Probá quitando alguno.">
                        <button type="button" className="btn btn--contorno" onClick={limpiarFiltros}>Quitar filtros</button>
                    </EstadoVacio>
                )}
            </section>

            <PanelFiltros
                abierto={filtrosAbiertos}
                onCerrar={() => setFiltrosAbiertos(false)}
                grupos={grupos}
                seleccion={seleccion}
                onCambiar={cambiarFiltros}
                onLimpiar={limpiarFiltros}
                resultados={respuesta ? total : null}
            />
        </div>
    );
}
