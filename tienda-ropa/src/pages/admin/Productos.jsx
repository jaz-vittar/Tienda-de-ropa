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
import { categorias } from '../../datos/catalogo';
import { admin, useApi } from '../../api';
import { formatoPrecio, normalizar } from '../../utils/formato';
import '../../styles/admin/paginas/productos.css';

const porPagina = 10;

const filtros = [
    { valor: 'todos', texto: 'Todos' },
    { valor: 'stock-bajo', texto: 'Stock bajo' },
    { valor: 'inactivos', texto: 'Inactivos' },
];

const opcionesCategoria = [
    { valor: '', texto: 'Todas las categorías' },
    ...['vestidos', 'sastreria', 'tejidos', 'camisas', 'pantalones', 'polleras', 'accesorios', 'sale'].map((c) => ({ valor: c, texto: categorias[c].titulo })),
];

// La API pagina de a 48 como máximo: se piden todas las páginas y se filtra acá (son pocos productos)
async function todosLosProductos() {
    const primera = await admin.productos({ porPagina: 48 });
    const resto = await Promise.all(
        Array.from({ length: primera.paginas - 1 }, (_, i) => admin.productos({ porPagina: 48, pagina: i + 2 })),
    );
    return [primera, ...resto].flatMap((r) => r.productos);
}

const codigo = (p) => (typeof p.id === 'number' ? `HB${String(p.id).padStart(3, '0')}` : 'Copia');

function BadgeStock({ producto, bajo }) {
    if (producto.stockTotal === 0) return <EstadoBadge estado="Sin stock" />;
    return <EstadoBadge estado={`${producto.stockTotal} u.`} tono={bajo ? 'alerta' : 'exito'} />;
}

// /admin/productos  (?q= busca, ?filtro=stock-bajo|inactivos)
export default function Productos() {
    const navigate = useNavigate();
    const idImportar = useId();
    const [params, setParams] = useSearchParams();
    const { state } = useLocation(); // al volver de editar: { aviso, eliminado }
    const respuesta = useApi(todosLosProductos, []);
    // Stock bajo: productos con alguna variante en 2 unidades o menos (lo calcula el dashboard de la API)
    const resumen = useApi(() => admin.dashboard(), []);
    const conStockBajo = new Set((resumen.datos?.stockBajo ?? []).map((v) => v.productoId));
    const tieneStockBajo = (p) => p.stockTotal > 0 && conStockBajo.has(p.id);
    // Cambios hechos en esta página encima de lo que trajo la API
    const [cambios, setCambios] = useState({}); // { id: { activo } }
    const [quitados, setQuitados] = useState(() => (state?.eliminado ? [state.eliminado] : []));
    const [copias, setCopias] = useState([]);
    const lista = [...copias, ...(respuesta.datos ?? [])]
        .filter((p) => !quitados.includes(p.id))
        .map((p) => ({ ...p, ...cambios[p.id] }));
    const [busqueda, setBusqueda] = useState(params.get('q') ?? '');
    const [categoria, setCategoria] = useState('');
    const [pagina, setPagina] = useState(1);
    const [elegidos, setElegidos] = useState([]);
    const [aBorrar, setABorrar] = useState(null); // un producto o 'seleccion'
    const [aviso, setAviso] = useState(state?.aviso ?? '');
    const [guardando, setGuardando] = useState([]); // ids que se están guardando en la API
    const filtro = filtros.some((f) => f.valor === params.get('filtro')) ? params.get('filtro') : 'todos';

    const cambiarFiltro = (valor) => {
        setParams(valor === 'todos' ? {} : { filtro: valor }, { replace: true, state: { mantenerScroll: true } });
        setPagina(1);
    };

    // Filtros
    const texto = normalizar(busqueda.trim());
    const filtrados = lista.filter((p) => {
        if (texto && !normalizar(`${p.nombre} ${codigo(p)}`).includes(texto)) return false;
        if (categoria === 'sale' ? !p.precioOferta : categoria && p.categoria?.slug !== categoria) return false;
        if (filtro === 'stock-bajo') return tieneStockBajo(p);
        if (filtro === 'inactivos') return !p.activo;
        return true;
    });
    const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
    const paginaActual = Math.min(pagina, totalPaginas);
    const visibles = filtrados.slice((paginaActual - 1) * porPagina, paginaActual * porPagina);

    // Acciones
    const marcar = (ids, activo) => setCambios((c) => ({ ...c, ...Object.fromEntries(ids.map((id) => [id, { activo }])) }));
    // Activar / desactivar: se ve al instante y vuelve atrás si la API da error. Las copias son solo de esta página.
    // Mientras se guarda, el interruptor queda deshabilitado y se avisa "Guardando…" (la API en Render puede tardar);
    // si se recarga antes de que responda, el cambio se pierde.
    const activar = async (ids, activo, { avisar = true } = {}) => {
        const anteriores = Object.fromEntries(ids.map((id) => [id, lista.find((p) => p.id === id)?.activo]));
        const deLaApi = ids.filter((id) => typeof id === 'number');
        marcar(ids, activo);
        setGuardando((g) => [...g, ...deLaApi]);
        if (avisar && deLaApi.length) setAviso('Guardando…');
        const resultados = await Promise.allSettled(deLaApi.map((id) => admin.activarProducto(id, activo)));
        setGuardando((g) => g.filter((id) => !deLaApi.includes(id)));
        const fallo = resultados.find((r) => r.status === 'rejected');
        if (fallo) {
            setCambios((c) => ({ ...c, ...Object.fromEntries(ids.map((id) => [id, { activo: anteriores[id] }])) }));
            setAviso(fallo.reason?.mensaje ?? 'No pudimos guardar el cambio. Probá de nuevo.');
            return false;
        }
        if (avisar) {
            const nombre = lista.find((p) => p.id === ids[0])?.nombre;
            setAviso(`Guardado: "${nombre}" ${activo ? 'ya se ve en la tienda' : 'ya no se ve en la tienda'}.`);
        }
        return true;
    };
    const duplicar = (p) => {
        const copia = { ...p, id: `copia-${Date.now()}`, nombre: `${p.nombre} (copia)`, activo: false };
        setCopias((l) => [copia, ...l]);
        setAviso(`Duplicamos "${p.nombre}". La copia queda inactiva hasta que la revises.`);
    };
    const borrar = () => {
        const ids = aBorrar === 'seleccion' ? elegidos : [aBorrar.id];
        setQuitados((q) => [...q, ...ids]);
        setElegidos((e) => e.filter((s) => !ids.includes(s)));
        setAviso(ids.length === 1 ? 'Eliminamos el producto.' : `Eliminamos ${ids.length} productos.`);
        setABorrar(null);
    };
    const activarElegidos = async (activo) => {
        const cantidad = elegidos.length;
        setAviso('Guardando…');
        if (await activar(elegidos, activo, { avisar: false })) {
            setAviso(`${cantidad} ${cantidad === 1 ? 'producto' : 'productos'} ${activo ? 'activados' : 'desactivados'}.`);
            setElegidos([]);
        }
    };
    const importar = (e) => {
        const archivo = e.target.files?.[0];
        if (archivo) setAviso(`Importamos ${archivo.name}.`);
        e.target.value = '';
    };

    // Selección
    const todosElegidos = visibles.length > 0 && visibles.every((p) => elegidos.includes(p.id));
    const alternar = (id) => setElegidos((e) => (e.includes(id) ? e.filter((s) => s !== id) : [...e, id]));
    const alternarTodos = () => setElegidos((e) => (todosElegidos
        ? e.filter((s) => !visibles.some((p) => p.id === s))
        : [...new Set([...e, ...visibles.map((p) => p.id)])]));

    const columnas = [
        {
            clave: 'elegir', ancho: 48, etiqueta: 'Elegir',
            titulo: <input type="checkbox" className="casilla-tabla" checked={todosElegidos} onChange={alternarTodos} aria-label="Elegir todos los de esta página" />,
            render: (p) => (
                <input type="checkbox" className="casilla-tabla" checked={elegidos.includes(p.id)} onChange={() => alternar(p.id)} onClick={(e) => e.stopPropagation()} aria-label={`Elegir ${p.nombre}`} />
            ),
        },
        { clave: 'producto', titulo: 'Producto', render: (p) => <CeldaProducto imagen={p.imagen} nombre={p.nombre} detalle={codigo(p)} /> },
        { clave: 'categoria', titulo: 'Categoría', render: (p) => p.categoria?.nombre ?? '—' },
        { clave: 'precio', titulo: 'Precio', render: (p) => formatoPrecio(p.precio) },
        { clave: 'oferta', titulo: 'Oferta', render: (p) => (p.precioOferta ? <span className="productos-admin__oferta">{formatoPrecio(p.precioOferta)}</span> : '—') },
        { clave: 'stock', titulo: 'Stock', render: (p) => <BadgeStock producto={p} bajo={tieneStockBajo(p)} /> },
        {
            clave: 'estado', titulo: 'Estado',
            render: (p) => (
                <span onClick={(e) => e.stopPropagation()}>
                    <Interruptor activo={p.activo} disabled={guardando.includes(p.id)} onCambiar={(activo) => activar([p.id], activo)} etiqueta={`${p.nombre} activo en la tienda`} ocultarEtiqueta />
                </span>
            ),
        },
        {
            clave: 'acciones', titulo: 'Acciones', alinear: 'der',
            render: (p) => (
                <div className="celda-acciones" onClick={(e) => e.stopPropagation()}>
                    <Link to={`/admin/productos/${p.id}`} className="icono icono--chico" aria-label={`Editar ${p.nombre}`}><Icono nombre="editar" tamanio={16} /></Link>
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
                    placeholder="Buscar por nombre o código"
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
                claveFila="id"
                onFila={(p) => typeof p.id === 'number' && navigate(`/admin/productos/${p.id}`)}
                claseFila={(p) => (p.activo ? '' : 'tabla-admin__fila--apagada')}
                vacio={respuesta.error
                    ? <>No pudimos cargar los productos. <button type="button" className="btn btn--contorno btn--chico" onClick={respuesta.recargar}>Reintentar</button></>
                    : respuesta.datos ? 'No hay productos con esos filtros.' : 'Cargando productos…'}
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
