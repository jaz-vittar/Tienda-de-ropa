import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import Icono from '../ui/Icono';
import Logo from '../ui/Logo';
import Pestanias from '../ui/Pestanias';
import BuscadorPill from '../ui/BuscadorPill';
import ImagenProducto from '../ui/ImagenProducto';
import { useSesion } from '../../hooks/useSesion';
import { esDelPanel } from '../../utils/permisos';
import '../../styles/tienda/menu-mobile.css';

const seccionesPorDefecto = [
    {
        clave: 'mujer',
        texto: 'Mujer',
        links: [
            { texto: 'Novedades', to: '/novedades' },
            { texto: 'Vestidos', to: '/vestidos' },
            { texto: 'Sastrería', to: '/sastreria' },
            { texto: 'Tejidos', to: '/tejidos' },
            { texto: 'Camisas', to: '/camisas' },
            { texto: 'Pantalones', to: '/pantalones' },
            { texto: 'Polleras y skorts', to: '/polleras' },
        ],
    },
    {
        clave: 'accesorios',
        texto: 'Accesorios',
        links: [
            { texto: 'Carteras', to: '/accesorios/carteras' },
            { texto: 'Bijou', to: '/accesorios/bijou' },
            { texto: 'Cinturones', to: '/accesorios/cinturones' },
            { texto: 'Pañuelos', to: '/accesorios/panuelos' },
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

// destacado: { texto: 'Sastrería', to: '/sastreria', imagen }
export default function MenuMobile({ abierto, onCerrar, onBuscar, secciones = seccionesPorDefecto, destacado }) {
    const [seccion, setSeccion] = useState(secciones[0].clave);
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
                <BuscadorPill
                    placeholder="Buscar"
                    etiqueta="Buscar productos"
                    onBuscar={(texto) => { onBuscar?.(texto); onCerrar(); }}
                />

                <Pestanias
                    variante="segmento"
                    className="menu-mobile__secciones"
                    etiqueta="Secciones"
                    opciones={secciones.map((s) => ({ valor: s.clave, texto: s.texto }))}
                    valor={seccion}
                    onCambiar={setSeccion}
                />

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

                {destacado && (
                    <Link to={destacado.to} className="menu-mobile__destacado" onClick={onCerrar}>
                        <ImagenProducto src={destacado.imagen} proporcion="7 / 3" />
                        <span className="menu-mobile__destacado-texto etiqueta">{destacado.texto}</span>
                    </Link>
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
