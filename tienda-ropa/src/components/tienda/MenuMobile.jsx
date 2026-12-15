import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import Icono from '../ui/Icono';
import Logo from '../ui/Logo';
import Pestanias from '../ui/Pestanias';
import { useCategoriasOcultas } from '../../utils/categoriasVisibles';
import { useSesion } from '../../hooks/useSesion';
import { esDelPanel } from '../../utils/permisos';
import '../../styles/tienda/menu-mobile.css';

const seccionesPorDefecto = [
    {
        clave: 'mujer',
        texto: 'Mujer',
        todo: '/mujer',
        links: [
            { texto: 'Novedades', to: '/novedades' },
            { texto: 'Vestidos', to: '/vestidos', id: 'vestidos' },
            { texto: 'Sastrería', to: '/sastreria', id: 'sastreria' },
            { texto: 'Tejidos', to: '/tejidos', id: 'tejidos' },
            { texto: 'Camisas', to: '/camisas', id: 'camisas' },
            { texto: 'Pantalones', to: '/pantalones', id: 'pantalones' },
            { texto: 'Polleras y skorts', to: '/polleras', id: 'polleras' },
        ],
    },
    {
        clave: 'accesorios',
        texto: 'Accesorios',
        todo: '/accesorios',
        links: [
            { texto: 'Carteras', to: '/accesorios/carteras', id: 'accesorios-carteras' },
            { texto: 'Bijou', to: '/accesorios/bijou', id: 'accesorios-bijou' },
            { texto: 'Cinturones', to: '/accesorios/cinturones', id: 'accesorios-cinturones' },
            { texto: 'Pañuelos', to: '/accesorios/panuelos', id: 'accesorios-panuelos' },
            { texto: 'Gorras', to: '/accesorios/gorras', id: 'accesorios-gorras' },
        ],
    },
    { clave: 'sale', texto: 'Sale', links: [{ texto: 'Todo el sale', to: '/sale' }] },
];

const extras = [
    { texto: 'Mi cuenta', to: '/cuenta', icono: 'usuario' },
    { texto: 'Favoritos', to: '/favoritos', icono: 'corazon' },
    { texto: 'Ayuda', to: '/ayuda', icono: 'chat' },
];

// Solo para vendedora, admin y dueña (a los clientes no les aparece)
const linkPanel = { texto: 'Administración', to: '/admin', icono: 'escudo' };

// Cada sección muestra sus links y, si tiene `todo`, al final un "Ver todo" con todo lo de esa categoría.
// Las categorías desactivadas en /admin/categorias (id = slug de la API) no aparecen.
// onAbrirBuscador: abre el buscador de la lupa (el que muestra resultados mientras se escribe)
export default function MenuMobile({ abierto, onCerrar, onAbrirBuscador, secciones: todas = seccionesPorDefecto }) {
    const ocultas = useCategoriasOcultas([abierto]);
    const secciones = todas
        .filter((s) => !ocultas.includes(s.clave))
        .map((s) => ({
            ...s,
            links: [
                ...s.links.filter((l) => !l.id || !ocultas.includes(l.id)),
                ...(s.todo ? [{ texto: 'Ver todo', to: s.todo }] : []),
            ],
        }));
    const [seccion, setSeccion] = useState(secciones[0]?.clave);
    const actual = secciones.find((s) => s.clave === seccion) ?? secciones[0];
    const { usuario } = useSesion();
    const links = esDelPanel(usuario) ? [...extras, linkPanel] : extras;

    return (
        <Offcanvas show={abierto} onHide={onCerrar} placement="start" className="menu-mobile" aria-label="Menú">
            <div className="menu-mobile__cabecera">
                <Logo tamanio="sm" />
                <button type="button" className="icono" onClick={onCerrar} aria-label="Cerrar menú">
                    <Icono nombre="cerrar" tamanio={22} />
                </button>
            </div>

            <div className="menu-mobile__cuerpo">
                <button type="button" className="buscador-pill menu-mobile__buscar" onClick={() => { onCerrar(); onAbrirBuscador?.(); }}>
                    <Icono nombre="buscar" tamanio={17} />
                    Buscar
                </button>

                <Pestanias
                    variante="segmento"
                    className="menu-mobile__secciones"
                    etiqueta="Secciones"
                    opciones={secciones.map((s) => ({ valor: s.clave, texto: s.texto }))}
                    valor={seccion}
                    onCambiar={setSeccion}
                />

                {actual?.links.length > 0 && (
                <ul className="menu-mobile__lista">
                    {actual.links.map((link) => (
                        <li key={link.to}>
                            <Link to={link.to} onClick={onCerrar}>
                                {link.texto}
                                <Icono nombre="flechaDer" tamanio={20} />
                            </Link>
                        </li>
                    ))}
                </ul>
                )}

                <ul className="menu-mobile__extra">
                    {links.map((extra) => (
                        <li key={extra.to}>
                            <Link to={extra.to} onClick={onCerrar}>
                                <Icono nombre={extra.icono} tamanio={22} />
                                {extra.texto}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </Offcanvas>
    );
}
