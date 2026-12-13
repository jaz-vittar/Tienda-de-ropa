import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import Campo from '../../components/ui/Campo';
import Casilla from '../../components/ui/Casilla';
import Interruptor from '../../components/ui/Interruptor';
import Notificacion from '../../components/ui/Notificacion';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import SeccionAdmin from '../../components/admin/SeccionAdmin';
import SubidaFotos from '../../components/admin/SubidaFotos';
import MatrizVariantes from '../../components/admin/MatrizVariantes';
import ModalAdmin from '../../components/admin/ModalAdmin';
import NoEncontradaAdmin from './NoEncontradaAdmin';
import { colorHex, configuracionInicial, productosAdmin, skuVariante, tallesRopa } from '../../datos/admin';
import { categorias } from '../../datos/catalogo';
import { aSlug, claveVariante, formatoPrecio } from '../../utils/formato';
import '../../styles/admin/paginas/editar-producto.css';

const opcionesCategoria = ['vestidos', 'sastreria', 'tejidos', 'camisas', 'pantalones', 'polleras', 'accesorios']
    .map((c) => ({ valor: c, texto: categorias[c].titulo }));

const guias = [
    { valor: 'vestidos', texto: 'Mujer · vestidos' },
    { valor: 'arriba', texto: 'Mujer · partes de arriba' },
    { valor: 'pantalones', texto: 'Mujer · pantalones' },
    { valor: 'calzado', texto: 'Calzado' },
    { valor: 'ninguna', texto: 'Sin guía de talles' },
];

const guiaSegun = (categoria) => ({ vestidos: 'vestidos', pantalones: 'pantalones', polleras: 'pantalones', accesorios: 'ninguna' }[categoria] ?? 'arriba');

// Todos los talles que se pueden elegir
const tallesPosibles = [...tallesRopa, '35', '36', '37', '38', '39', '40', 'Único'];

let siguienteId = 0;
const nuevaFoto = (color, src = null) => ({ id: `foto-${siguienteId++}`, color, src });

const vacio = {
    nombre: '', slug: '', descripcion: '', composicion: '', cuidados: '',
    precio: '', precioOferta: '', activo: true, categoria: 'vestidos', guia: 'vestidos',
    nuevo: true, destacado: false, colores: [], talles: [], stock: {}, fotos: [], sku: 'NP000',
};

const desdeProducto = (p) => ({
    nombre: p.nombre, slug: p.slug, descripcion: p.descripcion, composicion: p.composicion, cuidados: p.cuidados,
    precio: String(p.precio), precioOferta: p.precioOferta ? String(p.precioOferta) : '',
    activo: p.activo, categoria: p.categoria, guia: guiaSegun(p.categoria),
    nuevo: Boolean(p.nuevo), destacado: p.destacado,
    colores: p.colores, talles: p.talles, stock: p.stock, sku: p.sku,
    // Fotos de ejemplo: dos del color principal y una del segundo color
    fotos: [nuevaFoto(p.colores[0]), nuevaFoto(p.colores[0]), nuevaFoto(p.colores[1] ?? p.colores[0])],
});

function validar(f) {
    const errores = {};
    if (!f.nombre.trim()) errores.nombre = 'Escribí el nombre del producto.';
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.slug)) errores.slug = 'Solo minúsculas, números y guiones.';
    else if (productosAdmin.some((p) => p.slug === f.slug && p.slug !== f.slugOriginal)) errores.slug = 'Ya hay otro producto con esta URL.';
    if (!(Number(f.precio) > 0)) errores.precio = 'Ingresá el precio.';
    if (f.precioOferta && !(Number(f.precioOferta) < Number(f.precio))) errores.precioOferta = 'Tiene que ser menor al precio.';
    if (!f.colores.length || !f.talles.length) errores.variantes = 'Elegí al menos un color y un talle.';
    return errores;
}

// /admin/productos/:slug  y  /admin/productos/nuevo
export default function EditarProducto() {
    const { slug } = useParams();
    const esNuevo = slug === 'nuevo';
    const producto = productosAdmin.find((p) => p.slug === slug);
    if (!esNuevo && !producto) {
        return <NoEncontradaAdmin titulo="No encontramos ese producto" texto="Puede que lo hayan eliminado o que la URL esté mal." />;
    }
    return <FormProducto key={slug} producto={esNuevo ? null : producto} />;
}

function FormProducto({ producto }) {
    const navigate = useNavigate();
    const [form, setForm] = useState(() => ({ ...(producto ? desdeProducto(producto) : vacio), slugOriginal: producto?.slug }));
    const [slugTocado, setSlugTocado] = useState(Boolean(producto));
    const [errores, setErrores] = useState({});
    const [nuevoColor, setNuevoColor] = useState(null); // null: cerrado; '': escribiendo
    const [borrar, setBorrar] = useState(false);
    const [aviso, setAviso] = useState('');

    const cambiar = (campo, valor) => {
        setForm((f) => ({ ...f, [campo]: valor }));
        setErrores((e) => ({ ...e, [campo]: undefined }));
    };

    const cambiarNombre = (nombre) => {
        setForm((f) => ({ ...f, nombre, slug: slugTocado ? f.slug : aSlug(nombre) }));
        setErrores((e) => ({ ...e, nombre: undefined, slug: undefined }));
    };

    const cambiarCategoria = (categoria) => setForm((f) => ({ ...f, categoria, guia: guiaSegun(categoria) }));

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

    const guardar = (e) => {
        e.preventDefault();
        const encontrados = validar(form);
        setErrores(encontrados);
        if (Object.keys(encontrados).length) {
            setAviso('');
            requestAnimationFrame(() => document.querySelector('.editar-producto [aria-invalid="true"], .editar-producto__error')?.focus?.());
            return;
        }
        if (producto) {
            setAviso('Guardamos los cambios.');
        } else {
            navigate('/admin/productos', { state: { aviso: `Creamos "${form.nombre}". Ya se ve en la tienda.` } });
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
                <button type="submit" className="btn">{producto ? 'Guardar cambios' : 'Crear producto'}</button>
            </EncabezadoPagina>

            <div className="editar-producto__grilla">
                <div className="editar-producto__principal">
                    <SeccionAdmin titulo="Datos generales">
                        <Campo etiqueta="Nombre" value={form.nombre} onChange={(e) => cambiarNombre(e.target.value)} error={errores.nombre} required />
                        <Campo
                            etiqueta="URL"
                            prefijo="hibia.com.ar/producto/"
                            value={form.slug}
                            onChange={(e) => { setSlugTocado(true); cambiar('slug', e.target.value.toLowerCase().replace(/\s+/g, '-')); }}
                            error={errores.slug}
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
                                    {(form.categoria === 'accesorios' ? tallesPosibles.slice(5) : tallesRopa).map((t) => (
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
                                    colores={form.colores.map((c) => ({ nombre: c, hex: colorHex(c) }))}
                                    talles={form.talles}
                                    stock={form.stock}
                                    onCambiar={cambiarStock}
                                    sku={(c, t) => skuVariante(form.sku, c, t)}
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
                        <Campo etiqueta="Categoría" tipo="select" opciones={opcionesCategoria} value={form.categoria} onChange={(e) => cambiarCategoria(e.target.value)} />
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
                            onClick={() => navigate('/admin/productos', { state: { aviso: `Eliminamos "${producto?.nombre}".`, eliminado: producto?.slug } })}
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
