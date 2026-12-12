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
import NoEncontrada from './NoEncontrada';
import { aSlug } from '../../utils/formato';
import { categorias, productosDeCategoria } from '../../datos/catalogo';
import '../../styles/paginas/listado.css';

// Orden de los talles en el panel de filtros
const ordenTalles = ['XS', 'S', 'M', 'L', 'XL', '36', '37', '38', '39', '40', 'Único'];

const porTanda = 12; // cuántas prendas suma cada "Ver más"

const precioFinal = (pr) => pr.precioOferta ?? pr.precio;

const ordenar = (lista, orden) => {
    const copia = [...lista];
    if (orden === 'precio-asc') return copia.sort((a, b) => precioFinal(a) - precioFinal(b));
    if (orden === 'precio-desc') return copia.sort((a, b) => precioFinal(b) - precioFinal(a));
    if (orden === 'nuevos') return copia.sort((a, b) => Number(Boolean(b.nuevo)) - Number(Boolean(a.nuevo)));
    return copia;
};

// /vestidos, /vestidos/midi, /novedades, /sale...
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
    const [orden, setOrden] = useState('destacados');
    const [columnas, setColumnas] = useState(4);
    const [mostrados, setMostrados] = useState(porTanda);
    const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
    const [favoritos, setFavoritos] = useState(() => new Set());

    // Productos de la categoría (y subcategoría, si hay)
    const base = productosDeCategoria(clave).filter((pr) => !subcategoria || pr.subcategorias.includes(aSlug(subcategoria)));

    // Opciones de filtro: solo las que existen en estos productos
    const opciones = (campo) => [...new Set(base.flatMap((pr) => pr[campo]))];
    const grupos = [
        { clave: 'talles', titulo: 'Talle', opciones: opciones('talles').sort((a, b) => ordenTalles.indexOf(a) - ordenTalles.indexOf(b)) },
        { clave: 'tela', titulo: 'Tela', opciones: opciones('tela').sort() },
        { clave: 'colores', titulo: 'Color', opciones: opciones('colores').sort() },
    ];

    // Aplica filtros: dentro de un grupo alcanza con una opción; entre grupos tienen que cumplirse todos
    const filtrados = base.filter((pr) =>
        Object.entries(seleccion).every(([campo, elegidas]) =>
            !elegidas.length || [pr[campo]].flat().some((valor) => elegidas.includes(valor))));
    const productos = ordenar(filtrados, orden);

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

    const alternarFavorito = (producto) => {
        setFavoritos((prev) => {
            const nuevos = new Set(prev);
            if (nuevos.has(producto.slug)) nuevos.delete(producto.slug);
            else nuevos.add(producto.slug);
            return nuevos;
        });
    };

    const url = `/${clave}`;
    const migas = [{ texto: 'Inicio', to: '/' }, { texto: datos.titulo, to: url }];
    if (subcategoria) migas.push({ texto: subcategoria });

    const subcategorias = datos.subcategorias.length > 0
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
                    {productos.length} {productos.length === 1 ? 'prenda' : 'prendas'}
                </p>

                {subcategorias.length > 0 && (
                    <nav className="listado__subcategorias" aria-label={`Categorías de ${datos.titulo}`}>
                        <ListaSubcategorias items={subcategorias} />
                    </nav>
                )}

                <div className="listado__herramientas">
                    <BotonFiltros cantidad={activos.length} onClick={() => setFiltrosAbiertos(true)} />
                    <div className="solo-mobile">
                        <OrdenarPor valor={orden} onCambiar={setOrden} />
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
                        <OrdenarPor valor={orden} onCambiar={setOrden} />
                    </div>
                </div>

                {productos.length > 0 ? (
                    <>
                        <div className={`listado__grilla listado__grilla--${columnas}`} style={{ '--columnas': columnas }}>
                            {productos.slice(0, mostrados).map((producto) => (
                                <TarjetaProducto
                                    key={producto.slug}
                                    producto={producto}
                                    favorito={favoritos.has(producto.slug)}
                                    onFavorito={alternarFavorito}
                                />
                            ))}
                        </div>
                        <VerMas
                            mostrados={Math.min(mostrados, productos.length)}
                            total={productos.length}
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
                resultados={productos.length}
            />
        </div>
    );
}
