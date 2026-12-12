import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import Campo from '../../components/ui/Campo';
import ImagenProducto from '../../components/ui/ImagenProducto';
import Notificacion from '../../components/ui/Notificacion';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import SeccionAdmin from '../../components/admin/SeccionAdmin';
import EditorAnuncios from '../../components/admin/EditorAnuncios';
import ItemBanner from '../../components/admin/ItemBanner';
import ModalAdmin from '../../components/admin/ModalAdmin';
import { anunciosAdmin, bannersAdmin, hoyIso, mover } from '../../datos/admin';
import '../../styles/admin/paginas/contenido.css';

const vacio = { titulo: '', boton: 'Ver colección', link: '/novedades', desde: '2026-12-12', hasta: '2026-12-31', visible: true, imagen: null };

// Visible | Programado | Vencido | Oculto
const estadoBanner = (b, hoy) => {
    if (!b.visible) return 'Oculto';
    if (hoy > b.hasta) return 'Vencido';
    if (hoy < b.desde) return 'Programado';
    return 'Visible';
};

function validar(d) {
    const e = {};
    if (!d.titulo.trim()) e.titulo = 'Escribí el título del banner.';
    if (!d.boton.trim()) e.boton = 'Escribí el texto del botón.';
    if (!d.link.startsWith('/')) e.link = 'Tiene que empezar con /, por ejemplo /novedades.';
    if (!d.desde || !d.hasta) e.hasta = 'Elegí las dos fechas.';
    else if (d.hasta < d.desde) e.hasta = 'Tiene que ser después del inicio.';
    return e;
}

// /admin/contenido  (barra de anuncios + slider del inicio)
export default function Contenido() {
    const hoy = hoyIso();
    const idImagen = useId();
    const [anuncios, setAnuncios] = useState(anunciosAdmin.slice(0, 3));
    const [banners, setBanners] = useState(bannersAdmin);
    const [moviendo, setMoviendo] = useState(null);
    const [abierto, setAbierto] = useState(false);
    const [editando, setEditando] = useState({});
    const [datos, setDatos] = useState(vacio);
    const [errores, setErrores] = useState({});
    const [aviso, setAviso] = useState('');

    const abrir = (banner) => {
        setEditando(banner ?? {});
        setDatos(banner ?? vacio);
        setErrores({});
        setAbierto(true);
    };

    const cambiar = (campo, valor) => {
        setDatos((d) => ({ ...d, [campo]: valor }));
        setErrores((e) => ({ ...e, [campo]: undefined }));
    };

    const guardar = () => {
        const encontrados = validar(datos);
        setErrores(encontrados);
        if (Object.keys(encontrados).length) return;
        const banner = { ...datos, titulo: datos.titulo.trim(), id: editando.id ?? `b-${Date.now()}` };
        setBanners((lista) => (editando.id ? lista.map((b) => (b.id === editando.id ? banner : b)) : [...lista, banner]));
        setAviso(editando.id ? `Guardamos "${banner.titulo}".` : `Agregamos "${banner.titulo}" al slider.`);
        setAbierto(false);
    };

    const eliminar = () => {
        setBanners((lista) => lista.filter((b) => b.id !== editando.id));
        setAviso(`Sacamos "${editando.titulo}" del slider.`);
        setAbierto(false);
    };

    const cambiarImagen = (e) => {
        const archivo = e.target.files?.[0];
        if (archivo) cambiar('imagen', URL.createObjectURL(archivo));
        e.target.value = '';
    };

    const ordenarConTeclado = (e, i) => {
        const destino = { ArrowUp: i - 1, ArrowDown: i + 1 }[e.key];
        if (destino == null || destino < 0 || destino >= banners.length) return;
        e.preventDefault();
        setBanners((lista) => mover(lista, i, destino));
        const ul = e.currentTarget.closest('ul');
        requestAnimationFrame(() => ul?.children[destino]?.querySelector('.item-banner__manija')?.focus());
    };

    const guardarAnuncios = () => {
        setAnuncios((lista) => lista.filter((m) => m.texto.trim()));
        setAviso('Guardamos la barra de anuncios.');
    };

    return (
        <div className="contenido-admin">
            <EncabezadoPagina seccion="Tienda" titulo="Contenido del inicio">
                <Link to="/" target="_blank" rel="noreferrer" className="btn btn--contorno">
                    <Icono nombre="ojo" tamanio={16} /> Ver inicio
                </Link>
                <button type="button" className="btn" onClick={() => abrir(null)}>
                    <Icono nombre="mas" tamanio={16} /> Nuevo banner
                </button>
            </EncabezadoPagina>

            <SeccionAdmin titulo="Barra de anuncios" extra={<p className="contenido-admin__nota">Los mensajes rotan arriba de todo</p>}>
                <EditorAnuncios mensajes={anuncios} onCambiar={setAnuncios} />
                <button type="button" className="btn btn--chico contenido-admin__guardar" onClick={guardarAnuncios}>Guardar mensajes</button>
            </SeccionAdmin>

            <section className="contenido-admin__slider" aria-labelledby="titulo-slider">
                <div className="contenido-admin__cabecera">
                    <h2 id="titulo-slider">Slider del inicio</h2>
                    <p className="contenido-admin__nota">Arrastrá para cambiar el orden</p>
                </div>
                <ul className="lista-banners">
                    {banners.map((b, i) => (
                        <li
                            key={b.id}
                            className={moviendo === i ? 'lista-banners__moviendo' : ''}
                            draggable
                            onDragStart={(e) => { setMoviendo(i); e.dataTransfer.effectAllowed = 'move'; }}
                            onDragOver={(e) => { if (moviendo !== null) e.preventDefault(); }}
                            onDrop={(e) => { e.preventDefault(); if (moviendo !== null && moviendo !== i) setBanners((l) => mover(l, moviendo, i)); setMoviendo(null); }}
                            onDragEnd={() => setMoviendo(null)}
                        >
                            <ItemBanner
                                banner={b}
                                numero={i + 1}
                                estado={estadoBanner(b, hoy)}
                                onCambiarVisible={(visible) => setBanners((l) => l.map((x) => (x.id === b.id ? { ...x, visible } : x)))}
                                onEditar={() => abrir(b)}
                                manija={{
                                    onKeyDown: (e) => ordenarConTeclado(e, i),
                                    'aria-label': `${b.titulo}, posición ${i + 1} de ${banners.length}. Arrastrá o usá las flechas para moverlo`,
                                }}
                            />
                        </li>
                    ))}
                </ul>
            </section>

            <ModalAdmin
                abierto={abierto}
                onCerrar={() => setAbierto(false)}
                titulo={editando.id ? `Editar · ${editando.titulo}` : 'Nuevo banner'}
                onEnviar={guardar}
                ancho="lg"
                acciones={(
                    <>
                        {editando.id && <button type="button" className="btn btn--contorno btn--chico modal-admin__izquierda" onClick={eliminar}>Eliminar</button>}
                        <button type="button" className="btn btn--contorno btn--chico" onClick={() => setAbierto(false)}>Cancelar</button>
                        <button type="submit" className="btn btn--chico">{editando.id ? 'Guardar' : 'Agregar banner'}</button>
                    </>
                )}
            >
                <div className="contenido-admin__imagen">
                    <div className="contenido-admin__miniatura">
                        {datos.imagen ? <img src={datos.imagen} alt="" /> : <ImagenProducto proporcion="16 / 9" />}
                    </div>
                    <div>
                        <label htmlFor={idImagen} className="btn btn--contorno btn--chico">
                            <Icono nombre="subir" tamanio={14} /> {datos.imagen ? 'Cambiar imagen' : 'Subir imagen'}
                        </label>
                        <input id={idImagen} type="file" accept="image/*" className="visually-hidden" onChange={cambiarImagen} />
                        <p className="contenido-admin__nota">Horizontal, 1920 × 1080 px. JPG o WEBP.</p>
                    </div>
                </div>
                <Campo etiqueta="Título" value={datos.titulo} onChange={(e) => cambiar('titulo', e.target.value)} error={errores.titulo} placeholder="Florecer en lino" />
                <div className="modal-admin__fila">
                    <Campo etiqueta="Texto del botón" value={datos.boton} onChange={(e) => cambiar('boton', e.target.value)} error={errores.boton} />
                    <Campo etiqueta="Lleva a" value={datos.link} onChange={(e) => cambiar('link', e.target.value)} error={errores.link} placeholder="/novedades" />
                </div>
                <div className="modal-admin__fila">
                    <Campo etiqueta="Desde" tipo="date" value={datos.desde} onChange={(e) => cambiar('desde', e.target.value)} />
                    <Campo etiqueta="Hasta" tipo="date" value={datos.hasta} onChange={(e) => cambiar('hasta', e.target.value)} error={errores.hasta} />
                </div>
            </ModalAdmin>

            <Notificacion visible={Boolean(aviso)} onCerrar={() => setAviso('')}>{aviso}</Notificacion>
        </div>
    );
}
