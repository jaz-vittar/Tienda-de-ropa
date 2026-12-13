import { useState } from 'react';
import { Outlet, useMatch, useNavigate } from 'react-router-dom';
import Migas from '../../../components/ui/Migas';
import MenuCuenta from '../../../components/tienda/MenuCuenta';
import { useSesion } from '../../../hooks/useSesion';
import { fotoDe } from '../../../datos/catalogo';
import '../../../styles/paginas/mi-cuenta.css';

// ── Datos de ejemplo ──────────────────────────────────────────────

// Nombre, email y teléfono salen de la sesión; DNI y novedades todavía son de ejemplo.
// La sesión guarda el nombre completo ("Camila Méndez"): acá se separa en nombre y apellido.
const datosDeCuenta = (usuario) => {
    const [nombre, ...apellido] = usuario.nombre.split(' ');
    return {
        nombre,
        apellido: apellido.join(' '),
        email: usuario.email,
        telefono: usuario.telefono ?? '',
        dni: '38123456',
        novedades: true,
    };
};

const pedidosEjemplo = [
    {
        numero: 'LU-000123',
        fecha: '10/12/2026',
        estado: 'Pagado',
        productos: [
            { id: 1, nombre: 'Vestido Lucca', color: 'Chocolate', talle: 'S', cantidad: 1, precio: 159000, imagen: fotoDe('vestido-lucca', 'Chocolate') },
            { id: 2, nombre: 'Pantalón Lagos', color: 'Negro', talle: 'M', cantidad: 1, precio: 168000, imagen: fotoDe('pantalon-lagos', 'Negro') },
        ],
        envio: { texto: 'Envío a domicilio', costo: 6000 },
        entrega: ['Av. Mate de Luna 2150, 5° B', 'San Miguel de Tucumán (4000)'],
        pago: 'Pagado con tarjeta · 6 cuotas',
        seguimiento: [
            { texto: 'Pedido recibido', detalle: '10/12 · 14:32', hecho: true },
            { texto: 'Pago aprobado', detalle: '10/12 · 14:33', hecho: true },
            { texto: 'En preparación', detalle: 'Estimado 11/12' },
            { texto: 'Enviado', detalle: 'Te mandamos el seguimiento por email' },
            { texto: 'Entregado' },
        ],
    },
    {
        numero: 'LU-000098',
        fecha: '02/11/2026',
        estado: 'Enviado',
        productos: [
            { id: 1, nombre: 'Camisa Mendoza', color: 'Caramelo', talle: 'M', cantidad: 1, precio: 112000, imagen: fotoDe('camisa-mendoza', 'Caramelo') },
        ],
        envio: { texto: 'Envío a domicilio', costo: 0 },
        entrega: ['San Martín 650, piso 3', 'San Miguel de Tucumán (4000)'],
        pago: 'Pagado con transferencia',
        seguimiento: [
            { texto: 'Pedido recibido', detalle: '02/11 · 10:05', hecho: true },
            { texto: 'Pago aprobado', detalle: '02/11 · 11:20', hecho: true },
            { texto: 'En preparación', detalle: '03/11', hecho: true },
            { texto: 'Enviado', detalle: '04/11 · Seguimiento: AR123456789', hecho: true },
            { texto: 'Entregado', detalle: 'Estimado 06/11' },
        ],
    },
    {
        numero: 'LU-000071',
        fecha: '18/09/2026',
        estado: 'Entregado',
        productos: [
            { id: 1, nombre: 'Blazer Lagos', color: 'Marfil', talle: 'S', cantidad: 1, precio: 249000, imagen: fotoDe('blazer-lagos', 'Marfil') },
            { id: 2, nombre: 'Aros brillos', color: 'Dorado', talle: 'Único', cantidad: 1, precio: 34000, imagen: fotoDe('aros-brillos', 'Dorado') },
        ],
        envio: { texto: 'Retiro en local', costo: 0 },
        entrega: ['Local Centro', '25 de Mayo 450, San Miguel de Tucumán'],
        pago: 'Pagado con tarjeta · 3 cuotas',
        seguimiento: [
            { texto: 'Pedido recibido', detalle: '18/09 · 16:40', hecho: true },
            { texto: 'Pago aprobado', detalle: '18/09 · 16:41', hecho: true },
            { texto: 'En preparación', detalle: '19/09', hecho: true },
            { texto: 'Listo para retirar', detalle: '20/09', hecho: true },
            { texto: 'Entregado', detalle: '21/09 · 12:15', hecho: true },
        ],
    },
    {
        numero: 'LU-000040',
        fecha: '05/07/2026',
        estado: 'Cancelado',
        productos: [
            { id: 1, nombre: 'Skort Dublín', color: 'Camel', talle: 'M', cantidad: 1, precio: 86400, imagen: fotoDe('skort-dublin', 'Camel') },
        ],
        envio: { texto: 'Envío a domicilio', costo: 0 },
        entrega: ['Av. Mate de Luna 2150, 5° B', 'San Miguel de Tucumán (4000)'],
        pago: 'Pago devuelto a la tarjeta',
        seguimiento: [
            { texto: 'Pedido recibido', detalle: '05/07 · 09:12', hecho: true },
            { texto: 'Cancelado', detalle: '05/07 · 18:30 · Pago rechazado', hecho: true },
        ],
    },
];

// ──────────────────────────────────────────────────────────────────

// Estructura común de "Mi cuenta": saludo + menú a la izquierda + sección elegida a la derecha.
// Cada sección (Mis pedidos, Mis datos...) se muestra en <Outlet /> y recibe los datos por contexto.
export default function MiCuenta() {
    const navigate = useNavigate();
    const sesion = useSesion();
    const [usuario, setUsuario] = useState(() => datosDeCuenta(sesion.usuario));
    const pedidos = pedidosEjemplo;

    // "Mis datos" guarda acá y en la sesión (así el nombre nuevo se ve en todo el sitio)
    const guardarDatos = (datos) => {
        setUsuario(datos);
        sesion.actualizarUsuario({ nombre: `${datos.nombre} ${datos.apellido}`.trim(), email: datos.email, telefono: datos.telefono });
    };

    // "Detalle de pedido" apunta al pedido abierto; si no hay ninguno abierto, al más reciente
    const detalleAbierto = useMatch('/cuenta/pedidos/:numero');
    const numeroDetalle = detalleAbierto?.params.numero ?? pedidos[0]?.numero;

    const links = [
        { texto: 'Mis pedidos', to: '/cuenta/pedidos', end: true },
        ...(numeroDetalle ? [{ texto: 'Detalle de pedido', to: `/cuenta/pedidos/${numeroDetalle}` }] : []),
        { texto: 'Mis datos', to: '/cuenta/datos' },
        { texto: 'Direcciones', to: '/cuenta/direcciones' },
        { texto: 'Favoritos', to: '/cuenta/favoritos' },
    ];

    const cerrarSesion = () => {
        sesion.salir();
        navigate('/', { replace: true });
    };

    return (
        <div className="mi-cuenta contenedor">
            <Migas items={[{ texto: 'Inicio', to: '/' }, { texto: 'Mi cuenta' }]} />
            <h1 className="mi-cuenta__saludo">Hola, {usuario.nombre}</h1>

            <div className="mi-cuenta__grilla">
                <MenuCuenta
                    usuario={{ nombre: `${usuario.nombre} ${usuario.apellido}`, email: usuario.email }}
                    links={links}
                    onCerrarSesion={cerrarSesion}
                />
                <div className="mi-cuenta__seccion">
                    <Outlet context={{ usuario, setUsuario: guardarDatos, pedidos }} />
                </div>
            </div>
        </div>
    );
}
