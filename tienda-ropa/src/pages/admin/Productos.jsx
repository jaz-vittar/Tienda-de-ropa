import { useId, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import Campo from '../../components/ui/Campo';
import EstadoBadge from '../../components/ui/EstadoBadge';
import Interruptor from '../../components/ui/Interruptor';
import Pestanias from '../../components/ui/Pestanias';
import Paginacion from '../../components/ui/Paginacion';
import BuscadorPill from '../../components/ui/BuscadorPill';
import Notificacion from '../../components/ui/Notificacion';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import TarjetaMetrica from '../../components/admin/TarjetaMetrica';
import TablaAdmin from '../../components/admin/TablaAdmin';
import ModalAdmin from '../../components/admin/ModalAdmin';
import { CeldaProducto } from '../../components/admin/CeldasTabla';
import { configuracionInicial, productosAdmin } from '../../datos/admin';
import { categorias } from '../../datos/catalogo';
import { formatoPrecio, normalizar } from '../../utils/formato';
import '../../styles/admin/paginas/productos.css';

const porPagina = 10;
const minimo = configuracionInicial.stockMinimo;

const filtros = [
    { valor: 'todos', texto: 'Todos' },
    { valor: 'stock-bajo', texto: 'Stock bajo' },
    { valor: 'inactivos', texto: 'Inactivos' },
];

const opcionesCategoria = [
    { valor: '', texto: 'Todas las categorías' },
    ...['vestidos', 'sastreria', 'tejidos', 'camisas', 'pantalones', 'accesorios', 'sale'].map((c) => ({ valor: c, texto: categorias[c].titulo })),
];

// Stock bajo: la mitad o más de sus variantes (color + talle) quedaron en el mínimo o menos
const tieneStockBajo = (p) => {
    const variantes = Object.values(p.stock);
    return p.stockTotal > 0 && variantes.filter((n) => n <= minimo).length * 2 >= variantes.length;
};

function BadgeStock({ producto }) {
    if (producto.stockTotal === 0) return <EstadoBadge estado="Sin stock" />;
    return <EstadoBadge estado={`${producto.stockTotal} u.`} tono={tieneStockBajo(producto) ? 'alerta' : 'exito'} />;
}

// /admin/productos  (?q= busca, ?filtro=stock-bajo|inactivos)
export default function Productos() {
    const navigate = useNavigate();
    const idImportar = useId();
    const [params, setParams] = useSearchParams();
    const { state } = useLocation(); // al volver de editar: { aviso, eliminado }
    const [lista, setLista] = useState(() => productosAdmin.filter((p) => p.slug !== state?.eliminado));
    const [busqueda, setBusqueda] = useState(params.get('q') ?? '');
    const [categoria, setCategoria] = useState('');
    const [pagina, setPagina] = useState(1);
    const [elegidos, setElegidos] = useState([]);
    const [aBorrar, setABorrar] = useState(null); // un producto o 'seleccion'
    const [aviso, setAviso] = useState(state?.aviso ?? '');
    const filtro = filtros.some((f) => f.valor === params.get('filtro')) ? params.get('filtro') : 'todos';

    const cambiarFiltro = (valor) => {
        setParams(valor === 'todos' ? {} : { filtro: valor }, { replace: true, state: { mantenerScroll: true } });
        setPagina(1);
    };

    // Filtros
    const texto = normalizar(busqueda.trim());
    const filtrados = lista.filter((p) => {
        if (texto && !normalizar(`${p.nombre} ${p.sku}`).includes(texto)) return false;
        if (categoria === 'sale' ? !p.precioOferta : categoria && !p.categorias.includes(categoria)) return false;
        if (filtro === 'stock-bajo') return tieneStockBajo(p);
        if (filtro === 'inactivos') return !p.activo;
        return true;
    });
    const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
    const paginaActual = Math.min(pagina, totalPaginas);
    const visibles = filtrados.slice((paginaActual - 1) * porPagina, paginaActual * porPagina);

    // Acciones
    const actualizar = (slug, cambios) => setLista((l) => l.map((p) => (p.slug === slug ? { ...p, ...cambios } : p)));
    const duplicar = (p) => {
        const copia = { ...p, slug: `${p.slug}-copia-${Date.now()}`, nombre: `${p.nombre} (copia)`, sku: `${p.sku}-C`, activo: false };
        setLista((l) => [copia, ...l]);
        setAviso(`Duplicamos "${p.nombre}". La copia queda inactiva hasta que la revises.`);
    };
    const borrar = () => {
        const slugs = aBorrar === 'seleccion' ? elegidos : [aBorrar.slug];
        setLista((l) => l.filter((p) => !slugs.includes(p.slug)));
        setElegidos((e) => e.filter((s) => !slugs.includes(s)));
        setAviso(slugs.length === 1 ? 'Eliminamos el producto.' : `Eliminamos ${slugs.length} productos.`);
        setABorrar(null);
    };
    const activarElegidos = (activo) => {
        setLista((l) => l.map((p) => (elegidos.includes(p.slug) ? { ...p, activo } : p)));
        setAviso(`${elegidos.length} ${elegidos.length === 1 ? 'producto' : 'productos'} ${activo ? 'activados' : 'desactivados'}.`);
        setElegidos([]);
    };
    const importar = (e) => {
        const archivo = e.target.files?.[0];
        if (archivo) setAviso(`Importamos ${archivo.name}.`);
        e.target.value = '';
    };

    // Selección
    const todosElegidos = visibles.length > 0 && visibles.every((p) => elegidos.includes(p.slug));
    const alternar = (slug) => setElegidos((e) => (e.includes(slug) ? e.filter((s) => s !== slug) : [...e, slug]));
    const alternarTodos = () => setElegidos((e) => (todosElegidos
        ? e.filter((s) => !visibles.some((p) => p.slug === s))
        : [...new Set([...e, ...visibles.map((p) => p.slug)])]));

    const columnas = [
        {
            clave: 'elegir', ancho: 48, etiqueta: 'Elegir',
            titulo: <input type="checkbox" className="casilla-tabla" checked={todosElegidos} onChange={alternarTodos} aria-label="Elegir todos los de esta página" />,
            render: (p) => (
                <input type="checkbox" className="casilla-tabla" checked={elegidos.includes(p.slug)} onChange={() => alternar(p.slug)} onClick={(e) => e.stopPropagation()} aria-label={`Elegir ${p.nombre}`} />
            ),
        },
        { clave: 'producto', titulo: 'Producto', render: (p) => <CeldaProducto imagen={p.imagen} nombre={p.nombre} detalle={p.sku} /> },
        { clave: 'categoria', titulo: 'Categoría', render: (p) => categorias[p.categoria]?.titulo },
        { clave: 'precio', titulo: 'Precio', render: (p) => formatoPrecio(p.precio) },
        { clave: 'oferta', titulo: 'Oferta', render: (p) => (p.precioOferta ? <span className="productos-admin__oferta">{formatoPrecio(p.precioOferta)}</span> : '—') },
        { clave: 'stock', titulo: 'Stock', render: (p) => <BadgeStock producto={p} /> },
        {
            clave: 'estado', titulo: 'Estado',
            render: (p) => (
                <span onClick={(e) => e.stopPropagation()}>
                    <Interruptor activo={p.activo} onCambiar={(activo) => actualizar(p.slug, { activo })} etiqueta={`${p.nombre} activo en la tienda`} ocultarEtiqueta />
                </span>
            ),
        },
        {
            clave: 'acciones', titulo: 'Acciones', alinear: 'der',
            render: (p) => (
                <div className="celda-acciones" onClick={(e) => e.stopPropagation()}>
                    <Link to={`/admin/productos/${p.slug}`} className="icono icono--chico" aria-label={`Editar ${p.nombre}`}><Icono nombre="editar" tamanio={16} /></Link>
                    <button type="button" className="icono icono--chico" onClick={() => duplicar(p)} aria-label={`Duplicar ${p.nombre}`}><Icono nombre="copiar" tamanio={16} /></button>
                    <button type="button" className="icono icono--chico icono--peligro" onClick={() => setABorrar(p)} aria-label={`Eliminar ${p.nombre}`}><Icono nombre="papelera" tamanio={16} /></button>
                </div>
            ),
        },
    ];

    return (
        <div className="productos-admin">
            <EncabezadoPagina seccion="Catálogo" titulo="Productos">
                <label htmlFor={idImportar} className="btn btn--contorno">
                    <Icono nombre="subir" tamanio={16} /> Importar
                </label>
                <input id={idImportar} type="file" accept=".csv,.xlsx" className="visually-hidden" onChange={importar} />
                <Link to="/admin/productos/nuevo" className="btn"><Icono nombre="mas" tamanio={16} /> Nuevo producto</Link>
            </EncabezadoPagina>

            <div className="grilla-metricas productos-admin__metricas">
                <TarjetaMetrica etiqueta="Activos" valor={lista.filter((p) => p.activo).length} icono="caja" />
                <TarjetaMetrica etiqueta="Inactivos" valor={lista.filter((p) => !p.activo).length} icono="ojo" />
                <TarjetaMetrica etiqueta="En oferta" valor={lista.filter((p) => p.precioOferta).length} icono="etiqueta" />
                <TarjetaMetrica etiqueta="Stock bajo" valor={lista.filter(tieneStockBajo).length} icono="campana" destacada />
            </div>

            <div className="filtros-admin">
                <BuscadorPill
                    placeholder="Buscar por nombre o SKU"
                    valor={busqueda}
                    onCambiar={(v) => { setBusqueda(v); setPagina(1); }}
                />
                <div className="filtros-admin__select">
                    <Campo tipo="select" aria-label="Categoría" opciones={opcionesCategoria} value={categoria} onChange={(e) => { setCategoria(e.target.value); setPagina(1); }} />
                </div>
                <Pestanias opciones={filtros} valor={filtro} onCambiar={cambiarFiltro} etiqueta="Filtrar productos" />
            </div>

            {elegidos.length > 0 && (
                <div className="seleccion-admin" role="region" aria-label="Acciones sobre lo elegido">
                    <p>{elegidos.length} {elegidos.length === 1 ? 'producto elegido' : 'productos elegidos'}</p>
                    <button type="button" className="btn btn--contorno btn--chico" onClick={() => activarElegidos(true)}>Activar</button>
                    <button type="button" className="btn btn--contorno btn--chico" onClick={() => activarElegidos(false)}>Desactivar</button>
                    <button type="button" className="btn btn--contorno btn--chico" onClick={() => setABorrar('seleccion')}>Eliminar</button>
                </div>
            )}

            <TablaAdmin
                titulo="Productos"
                columnas={columnas}
                filas={visibles}
                claveFila="slug"
                onFila={(p) => navigate(`/admin/productos/${p.slug}`)}
                claseFila={(p) => (p.activo ? '' : 'tabla-admin__fila--apagada')}
                vacio="No hay productos con esos filtros."
            />

            <div className="pie-tabla">
                <p>Mostrando {visibles.length} de {filtrados.length} productos</p>
                <Paginacion pagina={paginaActual} total={totalPaginas} onCambiar={setPagina} />
            </div>

            <ModalAdmin
                abierto={aBorrar !== null}
                onCerrar={() => setABorrar(null)}
                titulo={aBorrar === 'seleccion' ? `Eliminar ${elegidos.length} productos` : 'Eliminar producto'}
                acciones={(
                    <>
                        <button type="button" className="btn btn--contorno btn--chico" onClick={() => setABorrar(null)}>Cancelar</button>
                        <button type="button" className="btn btn--chico" onClick={borrar}>Eliminar</button>
                    </>
                )}
            >
                <p>
                    {aBorrar === 'seleccion'
                        ? 'Los productos dejan de verse en la tienda.'
                        : <>“{aBorrar?.nombre}” deja de verse en la tienda.</>}
                    {' '}Los pedidos anteriores los siguen mostrando. Si solo querés ocultarlo un tiempo, mejor desactivalo.
                </p>
            </ModalAdmin>

            <Notificacion visible={Boolean(aviso)} onCerrar={() => setAviso('')}>{aviso}</Notificacion>
        </div>
    );
}
