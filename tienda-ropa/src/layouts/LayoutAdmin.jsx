import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import SidebarAdmin from '../components/admin/SidebarAdmin';
import TopbarAdmin from '../components/admin/TopbarAdmin';
import { devolucionesAdmin, pedidosAdmin, productosAdmin } from '../datos/admin';
import { useSesion } from '../hooks/useSesion';
import '../styles/admin/layout-admin.css';

// Avisos de ejemplo de la campanita
const notificaciones = [
    { id: 'n1', texto: 'Nuevo pedido LU-000123', detalle: 'Camila Méndez · $ 332.600', to: '/admin/pedidos/LU-000123', nueva: true },
    { id: 'n2', texto: 'Arrepentimiento ARR-0457', detalle: 'Pedido LU-000123', to: '/admin/devoluciones', nueva: true },
    { id: 'n3', texto: 'Stock bajo en 6 productos', detalle: 'Revisá antes del fin de semana', to: '/admin/productos?filtro=stock-bajo', nueva: false },
];


// Panel de administración: menú a la izquierda, barra arriba y la página en el medio
export default function LayoutAdmin() {
    const navigate = useNavigate();
    const { usuario, salir } = useSesion();
    const { pathname, state } = useLocation();
    const [menuAbierto, setMenuAbierto] = useState(false);
    // Pedidos y devoluciones compartidos entre páginas (useOutletContext): si se cambia
    // un estado en el detalle, se ve en el listado y en los contadores del menú
    const [pedidos, setPedidos] = useState(pedidosAdmin);
    const [devoluciones, setDevoluciones] = useState(devolucionesAdmin);

    // Contadores del menú: pedidos que hay que mover y devoluciones por revisar
    const contadores = {
        pedidos: pedidos.filter((p) => ['Pendiente de pago', 'Pagado', 'En preparación'].includes(p.estado)).length,
        devoluciones: devoluciones.filter((d) => d.estado === 'Pendiente').length,
    };

    // Cada página nueva arranca arriba (salvo filtros que cambian la URL: state.mantenerScroll)
    const mantenerScroll = Boolean(state?.mantenerScroll);
    useEffect(() => {
        if (!mantenerScroll) window.scrollTo(0, 0);
    }, [pathname, mantenerScroll]);

    // El buscador de arriba manda a la sección que corresponde
    const buscar = (texto = '') => {
        const q = texto.trim();
        if (!q) return;
        const t = q.toLowerCase();
        let destino = 'productos';
        if (/^lu-?\d/.test(t) || pedidosAdmin.some((p) => p.numero.toLowerCase().includes(t))) destino = 'pedidos';
        else if (!productosAdmin.some((p) => p.nombre.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t))) destino = 'clientes';
        navigate(`/admin/${destino}?q=${encodeURIComponent(q)}`);
    };

    return (
        <div className="layout-admin">
            <SidebarAdmin
                usuario={usuario}
                contadores={contadores}
                abierto={menuAbierto}
                onCerrar={() => setMenuAbierto(false)}
                onCerrarSesion={() => {
                    salir();
                    navigate('/login', { replace: true });
                }}
            />
            <div className="layout-admin__principal">
                <TopbarAdmin onBuscar={buscar} onAbrirMenu={() => setMenuAbierto(true)} notificaciones={notificaciones} />
                <main className="layout-admin__contenido">
                    <Outlet context={{ pedidos, setPedidos, devoluciones, setDevoluciones }} />
                </main>
            </div>
        </div>
    );
}
