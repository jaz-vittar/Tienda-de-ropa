import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import Campo from '../../components/ui/Campo';
import Casilla from '../../components/ui/Casilla';
import Interruptor from '../../components/ui/Interruptor';
import Notificacion from '../../components/ui/Notificacion';
import Aviso from '../../components/ui/Aviso';
import EstadoVacio from '../../components/ui/EstadoVacio';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import SeccionAdmin from '../../components/admin/SeccionAdmin';
import SubidaFotos from '../../components/admin/SubidaFotos';
import MatrizVariantes from '../../components/admin/MatrizVariantes';
import ModalAdmin from '../../components/admin/ModalAdmin';
import NoEncontradaAdmin from './NoEncontradaAdmin';
import { colorHex, configuracionInicial, skuVariante, tallesRopa } from '../../datos/admin';
import { admin, catalogo, useApi } from '../../api';
import { aSlug, claveVariante, formatoPrecio } from '../../utils/formato';
import '../../styles/admin/paginas/editar-producto.css';

const guias = [
    { valor: 'vestidos', texto: 'Mujer · vestidos' },
    { valor: 'arriba', texto: 'Mujer · partes de arriba' },
    { valor: 'pantalones', texto: 'Mujer · pantalones' },
    { valor: 'ninguna', texto: 'Sin guía de talles' },
];

// slug de la categoría principal ('vestidos-midi' → 'vestidos')
const guiaSegun = (categoria = '') => ({ vestidos: 'vestidos', pantalones: 'pantalones', polleras: 'pantalones', accesorios: 'ninguna' }[categoria.split('-')[0]] ?? 'arriba');

// Los talles que acepta la API
const tallesPosibles = [...tallesRopa, 'Único'];

// La API pide el color en #RRGGBB
const hexCompleto = (hex) => (/^#[0-9a-f]{3}$/i.test(hex) ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex);

let siguienteId = 0;
const nuevaFoto = (color, src = null) => ({ id: `foto-${siguienteId++}`, color, src });

// Composición y Cuidados tienen su campo; el resto de los detalles (ej.: Envíos y cambios) se guardan como están
const camposDetalle = ['Composición', 'Cuidados'];
const textoDetalle = (p, titulo) => p.detalles?.find((d) => d.titulo === titulo)?.texto ?? '';

const vacio = {
    nombre: '', descripcion: '', composicion: '', cuidados: '', otrosDetalles: [],
    precio: '', precioOferta: '', activo: true, categoriaId: '', guia: 'vestidos',
    nuevo: true, destacado: false, colores: [], hex: {}, talles: [], stock: {}, fotos: [],
};

// Producto de la API (GET /admin/productos/:id) → formulario
const desdeProducto = (p) => {
    // Una foto por URL, con su color (las que están en todos los colores quedan sin color)
    const vistas = new Set();
    const fotos = [];
    Object.entries(p.fotos ?? {}).forEach(([color, urls]) => urls.forEach((src) => {
        if (vistas.has(src)) return;
        vistas.add(src);
        fotos.push(nuevaFoto(color, src));
    }));
    if (!fotos.length) p.imagenes?.forEach((src) => fotos.push(nuevaFoto(null, src)));

    return {
        nombre: p.nombre, descripcion: p.descripcion ?? '',
        composicion: textoDetalle(p, 'Composición'), cuidados: textoDetalle(p, 'Cuidados'),
        otrosDetalles: (p.detalles ?? []).filter((d) => !camposDetalle.includes(d.titulo)),
        precio: String(p.precio), precioOferta: p.precioOferta ? String(p.precioOferta) : '',
        activo: p.activo, categoriaId: p.categoria?.id ? String(p.categoria.id) : '', guia: guiaSegun(p.categoria?.slug),
        nuevo: Boolean(p.nuevo), destacado: Boolean(p.destacado),
        colores: p.colores.map((c) => c.nombre),
        hex: Object.fromEntries(p.colores.map((c) => [c.nombre, c.hex])),
        talles: p.talles, stock: p.stock ?? {}, fotos,
    };
};

// Formulario → cuerpo de POST/PUT /admin/productos
const aGuardar = (f) => {
    const stock = {};
    f.colores.forEach((c) => f.talles.forEach((t) => { stock[claveVariante(c, t)] = Number(f.stock[claveVariante(c, t)] ?? 0); }));
    return {
        nombre: f.nombre.trim(),
        descripcion: f.descripcion.trim(),
        categoriaId: f.categoriaId ? Number(f.categoriaId) : null,
        precio: Number(f.precio),
        precioOferta: f.precioOferta ? Number(f.precioOferta) : null,
        nuevo: f.nuevo, destacado: f.destacado, activo: f.activo,
        colores: f.colores.map((nombre) => ({ nombre, hex: hexCompleto(f.hex[nombre] ?? colorHex(nombre)) })),
        talles: f.talles,
        stock,
        // Las fotos recién elegidas son archivos de esta compu (blob:): la API recibe URLs
        imagenes: f.fotos
            .filter((foto) => foto.src && !foto.src.startsWith('blob:'))
            // Con color: se ve solo en ese color. Sin color (o si ya no está en el producto): en todos
            .map((foto) => ({ url: foto.src, color: f.colores.includes(foto.color) ? foto.color : null })),
        detalles: [
            ...camposDetalle
                .map((titulo, i) => ({ titulo, texto: [f.composicion, f.cuidados][i].trim() }))
                .filter((d) => d.texto),
            ...f.otrosDetalles,
        ],
    };
};

function validar(f) {
    const errores = {};
    if (f.nombre.trim().length < 2) errores.nombre = 'Escribí el nombre del producto.';
    if (!(Number(f.precio) > 0)) errores.precio = 'Ingresá el precio.';
    if (f.precioOferta && !(Number(f.precioOferta) < Number(f.precio))) errores.precioOferta = 'Tiene que ser menor al precio.';
    if (!f.colores.length || !f.talles.length) errores.variantes = 'Elegí al menos un color y un talle.';
    return errores;
}

// Categorías de la API → opciones del select (las subcategorías debajo de su categoría)
const armarOpciones = (lista) => {
    const principales = lista.filter((c) => !c.padreId);
    return [
        { valor: '', texto: 'Sin categoría' },
        ...principales.flatMap((c) => [
            { valor: String(c.id), texto: c.nombre },
            ...lista.filter((s) => s.padreId === c.id).map((s) => ({ valor: String(s.id), texto: `${c.nombre} · ${s.nombre}` })),
        ]),
    ];
};

// /admin/productos/:id  y  /admin/productos/nuevo  (el parámetro de la ruta se llama :slug, pero lleva el id de la API)
export default function EditarProducto() {
    const { slug: id } = useParams();
    const esNuevo = id === 'nuevo';
    const respuesta = useApi(() => (esNuevo ? Promise.resolve(null) : admin.producto(id)), [id]);
    const categorias = useApi(() => catalogo.categorias(), []);

    if (!esNuevo && [400, 404].includes(respuesta.error?.status)) {
        return <NoEncontradaAdmin titulo="No encontramos ese producto" texto="Puede que lo hayan eliminado o que la URL esté mal." />;
    }
    if (!esNuevo && respuesta.error) {
        return (
            <EstadoVacio icono="cambio" titulo="No pudimos cargar el producto" texto={respuesta.error.mensaje}>
                <button type="button" className="btn" onClick={respuesta.recargar}>Reintentar</button>
            </EstadoVacio>
        );
    }
    // Mientras carga (o si quedó el producto anterior al cambiar de URL)
    if (!esNuevo && String(respuesta.datos?.id) !== id) {
        return <p className="editar-producto__cargando" aria-live="polite">Cargando el producto…</p>;
    }
    return <FormProducto key={id} producto={esNuevo ? null : respuesta.datos} categorias={categorias.datos ?? []} />;
}

function FormProducto({ producto: inicial, categorias }) {
    const navigate = useNavigate();
    const [producto, setProducto] = useState(inicial);
    const [form, setForm] = useState(() => (inicial ? desdeProducto(inicial) : vacio));
    const [errores, setErrores] = useState({});
    const [errorGuardar, setErrorGuardar] = useState('');
    const [guardando, setGuardando] = useState(false);
    const [nuevoColor, setNuevoColor] = useState(null); // null: cerrado; '': escribiendo
    const [borrar, setBorrar] = useState(false);
    const [aviso, setAviso] = useState('');

    const opcionesCategoria = armarOpciones(categorias);
    const slugCategoria = categorias.find((c) => String(c.id) === form.categoriaId)?.slug ?? '';
    const esAccesorio = slugCategoria.startsWith('accesorios');
    const sku = producto ? `HB${String(producto.id).padStart(3, '0')}` : 'HB000';

    const cambiar = (campo, valor) => {
        setForm((f) => ({ ...f, [campo]: valor }));
        setErrores((e) => ({ ...e, [campo]: undefined }));
    };

    const cambiarCategoria = (categoriaId) => {
        const slug = categorias.find((c) => String(c.id) === categoriaId)?.slug;
        setForm((f) => ({ ...f, categoriaId, guia: guiaSegun(slug) }));
    };

    // Variantes
    const quitarColor = (color) => setForm((f) => ({ ...f, colores: f.colores.filter((c) => c !== color) }));
    const agregarColor = () => {
        const nombre = (nuevoColor ?? '').trim();
        const conMayuscula = nombre.charAt(0).toUpperCase() + nombre.slice(1);
        if (nombre && !form.colores.some((c) => c.toLowerCase() === nombre.toLowerCase())) {
            setForm((f) => ({ ...f, colores: [...f.colores, conMayuscula] }));
            setErrores((e) => ({ ...e, variantes: undefined }));
        }
        setNuevoColor(null);
    };
    const alternarTalle = (talle) => {
        setForm((f) => ({
            ...f,
            talles: f.talles.includes(talle)
                ? f.talles.filter((t) => t !== talle)
                : tallesPosibles.filter((t) => t === talle || f.talles.includes(t)),
        }));
        setErrores((e) => ({ ...e, variantes: undefined }));
    };
    const cambiarStock = (color, talle, n) => setForm((f) => ({ ...f, stock: { ...f.stock, [claveVariante(color, talle)]: n } }));
    const stockTotal = form.colores.reduce((s, c) => s + form.talles.reduce((st, t) => st + (form.stock[claveVariante(c, t)] ?? 0), 0), 0);

    // Fotos
    const agregarFotos = (archivos) => setForm((f) => ({
        ...f,
        fotos: [...f.fotos, ...archivos.map((a) => nuevaFoto(null, URL.createObjectURL(a)))],
    }));
    const moverFoto = (desde, hasta) => setForm((f) => {
        const fotos = [...f.fotos];
        const [foto] = fotos.splice(desde, 1);
        fotos.splice(hasta, 0, foto);
        return { ...f, fotos };
    });

    const enfocarError = () => requestAnimationFrame(() => document.querySelector('.editar-producto [aria-invalid="true"], .editar-producto__error, .editar-producto .aviso')?.focus?.());

    const guardar = async (e) => {
        e.preventDefault();
        const encontrados = validar(form);
        setErrores(encontrados);
        setErrorGuardar('');
        if (Object.keys(encontrados).length) {
            setAviso('');
            enfocarError();
            return;
        }
        setGuardando(true);
        try {
            if (producto) {
                const { producto: guardado } = await admin.guardarProducto(producto.id, aGuardar(form));
                setProducto(guardado);
                setAviso('Guardamos los cambios.');
            } else {
                await admin.crearProducto(aGuardar(form));
                navigate('/admin/productos', { state: { aviso: `Creamos "${form.nombre.trim()}".${form.activo ? ' Ya se ve en la tienda.' : ''}` } });
            }
        } catch (error) {
            // Errores por campo (400 DATOS_INVALIDOS): { precioOferta: '...' }
            const campos = error.campos ?? {};
            setErrores({
                nombre: campos.nombre, precio: campos.precio, precioOferta: campos.precioOferta,
                variantes: campos.colores ?? campos.talles ?? campos.stock,
            });
            setErrorGuardar(error.mensaje ?? 'No pudimos guardar el producto. Probá de nuevo.');
            enfocarError();
        } finally {
            setGuardando(false);
        }
    };

    const sinImpuestos = Number(form.precioOferta || form.precio) / 1.21;

    return (
        <form className="editar-producto" onSubmit={guardar} noValidate>
            <EncabezadoPagina
                seccion={<><Link to="/admin/productos">Productos</Link> / {producto ? producto.nombre : 'Nuevo'}</>}
                titulo={producto ? 'Editar producto' : 'Nuevo producto'}
            >
                <Link to="/admin/productos" className="btn btn--contorno">Cancelar</Link>
                {producto && (
                    <Link to={`/producto/${producto.slug}`} target="_blank" rel="noreferrer" className="btn btn--contorno">
                        <Icono nombre="ojo" tamanio={16} /> Vista previa
                    </Link>
                )}
                <button type="submit" className="btn" disabled={guardando}>{guardando ? 'Guardando…' : producto ? 'Guardar cambios' : 'Crear producto'}</button>
            </EncabezadoPagina>

            {errorGuardar && <Aviso tipo="error">{errorGuardar}</Aviso>}

            <div className="editar-producto__grilla">
                <div className="editar-producto__principal">
                    <SeccionAdmin titulo="Datos generales">
                        <Campo etiqueta="Nombre" value={form.nombre} onChange={(e) => cambiar('nombre', e.target.value)} error={errores.nombre} required />
                        <Campo
                            etiqueta="URL"
                            prefijo="hibia.com.ar/producto/"
                            value={producto && form.nombre === producto.nombre ? producto.slug : aSlug(form.nombre)}
                            readOnly
                            ayuda="Se arma sola con el nombre."
                        />
                        <Campo etiqueta="Descripción" tipo="textarea" value={form.descripcion} onChange={(e) => cambiar('descripcion', e.target.value)} />
                        <div className="editar-producto__par">
                            <Campo etiqueta="Composición" value={form.composicion} onChange={(e) => cambiar('composicion', e.target.value)} placeholder="100% lino" />
                            <Campo etiqueta="Cuidados" value={form.cuidados} onChange={(e) => cambiar('cuidados', e.target.value)} placeholder="Lavar a mano en agua fría" />
                        </div>
                    </SeccionAdmin>

                    <SeccionAdmin titulo="Fotos" extra={<p className="editar-producto__nota">Arrastrá para ordenar</p>}>
                        <SubidaFotos
                            fotos={form.fotos}
                            onAgregar={agregarFotos}
                            onQuitar={(id) => cambiar('fotos', form.fotos.filter((f) => f.id !== id))}
                            onMover={moverFoto}
                        />
                    </SeccionAdmin>

                    <SeccionAdmin titulo="Variantes y stock" extra={<span className="badge editar-producto__total">Stock total: {stockTotal} u.</span>}>
                        <div className="editar-producto__opciones">
                            <fieldset>
                                <legend className="etiqueta">Colores</legend>
                                <div className="editar-producto__chips">
                                    {form.colores.map((c) => (
                                        <button key={c} type="button" className="chip chip--activo" onClick={() => quitarColor(c)} aria-label={`Quitar color ${c}`}>
                                            {c} <Icono nombre="cerrar" tamanio={12} />
                                        </button>
                                    ))}
                                    {nuevoColor === null ? (
                                        <button type="button" className="chip" onClick={() => setNuevoColor('')}>
                                            <Icono nombre="mas" tamanio={12} /> Color
                                        </button>
                                    ) : (
                                        <input
                                            className="input editar-producto__color-nuevo"
                                            autoFocus
                                            value={nuevoColor}
                                            onChange={(e) => setNuevoColor(e.target.value)}
                                            onBlur={agregarColor}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') { e.preventDefault(); agregarColor(); }
                                                if (e.key === 'Escape') setNuevoColor(null);
                                            }}
                                            placeholder="Ej.: Salvia"
                                            aria-label="Nombre del color nuevo (Enter para agregar)"
                                        />
                                    )}
                                </div>
                            </fieldset>
                            <fieldset>
                                <legend className="etiqueta">Talles</legend>
                                <div className="editar-producto__chips">
                                    {(esAccesorio ? ['Único'] : tallesRopa).map((t) => (
                                        <button
                                            key={t}
                                            type="button"
                                            className={`chip editar-producto__talle ${form.talles.includes(t) ? 'chip--activo' : ''}`}
                                            onClick={() => alternarTalle(t)}
                                            aria-pressed={form.talles.includes(t)}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </fieldset>
                        </div>

                        {errores.variantes && <p className="campo__error editar-producto__error" tabIndex={-1}>{errores.variantes}</p>}

                        {form.colores.length > 0 && form.talles.length > 0 && (
                            <>
                                <MatrizVariantes
                                    colores={form.colores.map((c) => ({ nombre: c, hex: form.hex[c] ?? colorHex(c) }))}
                                    talles={form.talles}
                                    stock={form.stock}
                                    onCambiar={cambiarStock}
                                    sku={(c, t) => skuVariante(sku, c, t)}
                                    stockBajo={configuracionInicial.stockMinimo}
                                />
                                <p className="editar-producto__nota">
                                    Las celdas rosadas tienen {configuracionInicial.stockMinimo} unidades o menos. El SKU de cada variante se genera solo.
                                </p>
                            </>
                        )}
                    </SeccionAdmin>
                </div>

                <aside className="editar-producto__lateral">
                    <SeccionAdmin titulo="Estado">
                        <div className="editar-producto__estado">
                            <Interruptor activo={form.activo} onCambiar={(v) => cambiar('activo', v)} etiqueta="Activo en la tienda" />
                        </div>
                        <p className="editar-producto__nota">
                            Inactivo: no se ve en la tienda, pero se guarda para los pedidos anteriores.
                        </p>
                    </SeccionAdmin>

                    <SeccionAdmin titulo="Precio">
                        <Campo etiqueta="Precio" tipo="number" min={0} inputMode="numeric" prefijo="$" value={form.precio} onChange={(e) => cambiar('precio', e.target.value)} error={errores.precio} />
                        <Campo
                            etiqueta="Precio de oferta"
                            tipo="number"
                            min={0}
                            inputMode="numeric"
                            prefijo="$"
                            placeholder="Opcional"
                            value={form.precioOferta}
                            onChange={(e) => cambiar('precioOferta', e.target.value)}
                            error={errores.precioOferta}
                            ayuda={form.precioOferta && Number(form.precioOferta) < Number(form.precio)
                                ? `${Math.round((1 - form.precioOferta / form.precio) * 100)}% off`
                                : undefined}
                        />
                        {sinImpuestos > 0 && (
                            <p className="editar-producto__nota">Sin impuestos nacionales: {formatoPrecio(sinImpuestos)}</p>
                        )}
                    </SeccionAdmin>

                    <SeccionAdmin titulo="Organización">
                        <Campo etiqueta="Categoría" tipo="select" opciones={opcionesCategoria} value={form.categoriaId} onChange={(e) => cambiarCategoria(e.target.value)} />
                        <Campo etiqueta="Guía de talles" tipo="select" opciones={guias} value={form.guia} onChange={(e) => cambiar('guia', e.target.value)} />
                        <div className="editar-producto__casillas">
                            <Casilla etiqueta="Marcar como nuevo" checked={form.nuevo} onChange={(e) => cambiar('nuevo', e.target.checked)} />
                            <Casilla etiqueta="Destacar en el inicio" checked={form.destacado} onChange={(e) => cambiar('destacado', e.target.checked)} />
                        </div>
                    </SeccionAdmin>

                    {producto && (
                        <button type="button" className="btn btn--contorno editar-producto__eliminar" onClick={() => setBorrar(true)}>
                            <Icono nombre="papelera" tamanio={16} /> Eliminar producto
                        </button>
                    )}
                </aside>
            </div>

            <ModalAdmin
                abierto={borrar}
                onCerrar={() => setBorrar(false)}
                titulo="Eliminar producto"
                acciones={(
                    <>
                        <button type="button" className="btn btn--contorno btn--chico" onClick={() => setBorrar(false)}>Cancelar</button>
                        <button
                            type="button"
                            className="btn btn--chico"
                            onClick={() => navigate('/admin/productos', { state: { aviso: `Eliminamos "${producto?.nombre}".`, eliminado: producto?.id } })}
                        >
                            Eliminar
                        </button>
                    </>
                )}
            >
                <p>
                    “{producto?.nombre}” deja de verse en la tienda. Los pedidos anteriores lo siguen mostrando.
                    Si solo querés ocultarlo un tiempo, mejor desactivalo.
                </p>
            </ModalAdmin>

            <Notificacion visible={Boolean(aviso)} onCerrar={() => setAviso('')}>{aviso}</Notificacion>
        </form>
    );
}
