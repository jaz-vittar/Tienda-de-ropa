import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import SidebarAdmin from '../components/admin/SidebarAdmin';
import TopbarAdmin from '../components/admin/TopbarAdmin';
import SelectorFechas from '../components/admin/SelectorFechas';
import { devolucionesAdmin, pedidosAdmin, productosAdmin } from '../datos/admin';
import { useSesion } from '../hooks/useSesion';
import { admin, textoEstado, useApi } from '../api';
import { formatoPrecio } from '../utils/formato';
import '../styles/admin/layout-admin.css';

// Campanita: los últimos pedidos y el stock bajo, de la API. "Nuevo" = un pedido que todavía no
// se vio al abrir la campanita en este navegador (se guarda el número del último visto).
const CLAVE_VISTO = 'hibia-avisos-visto';
const cadaCuanto = 60 * 1000; // se vuelven a pedir cada minuto (y al cambiar de página)

function armarAvisos(pedidos, resumen, visto) {
    const avisos = pedidos.map((p) => ({
        id: `pedido-${p.id}`,
        texto: `Pedido #${p.numero}`,
        detalle: `${p.cliente?.nombre ?? 'Sin nombre'} · ${formatoPrecio(p.total)} · ${textoEstado(p.estado)}`,
        to: `/admin/pedidos/${p.numero}`,
        nueva: p.id > visto,
    }));
    const conStockBajo = new Set((resumen?.stockBajo ?? []).map((v) => v.productoId)).size;
    if (conStockBajo > 0) {
        avisos.push({
            id: 'stock-bajo',
            texto: `Stock bajo en ${conStockBajo} ${conStockBajo === 1 ? 'producto' : 'productos'}`,
            detalle: 'Revisá antes de que se agoten',
            to: '/admin/productos?filtro=stock-bajo',
            nueva: false,
        });
    }
    return avisos;
}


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
    // Desde / hasta del dashboard (se elige arriba, al lado del buscador)
    const [fechas, setFechas] = useState({ desde: '', hasta: '' });

    // Avisos de la campanita y cantidad de pedidos por preparar (API)
    const ultimos = useApi(() => admin.pedidos({ porPagina: 5 }), [pathname]);
    const resumen = useApi(() => admin.dashboard(), [pathname]);
    const { recargar: recargarPedidos } = ultimos;
    const { recargar: recargarResumen } = resumen;
    useEffect(() => {
        const reloj = setInterval(() => { recargarPedidos(); recargarResumen(); }, cadaCuanto);
        return () => clearInterval(reloj);
    }, [recargarPedidos, recargarResumen]);
    const [visto, setVisto] = useState(() => Number(localStorage.getItem(CLAVE_VISTO)) || 0);
    const pedidosRecientes = ultimos.datos?.pedidos ?? [];
    const notificaciones = armarAvisos(pedidosRecientes, resumen.datos, visto);
    const marcarVistos = () => {
        const ultimo = Math.max(visto, ...pedidosRecientes.map((p) => p.id));
        localStorage.setItem(CLAVE_VISTO, String(ultimo));
        setVisto(ultimo);
    };

    // Contadores del menú: pedidos que hay que mover y devoluciones por revisar
    const contadores = {
        pedidos: resumen.datos?.pedidosPendientes ?? 0,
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

    const cerrarSesion = () => {
        salir();
        navigate('/login', { replace: true });
    };

    return (
        <div className="layout-admin">
            <SidebarAdmin
                usuario={usuario}
                contadores={contadores}
                abierto={menuAbierto}
                onCerrar={() => setMenuAbierto(false)}
            />
            <div className="layout-admin__principal">
                <TopbarAdmin
                    usuario={usuario}
                    onBuscar={buscar}
                    onAbrirMenu={() => setMenuAbierto(true)}
                    notificaciones={notificaciones}
                    onVerAvisos={marcarVistos}
                    onCerrarSesion={cerrarSesion}
                >
                    {pathname === '/admin' && <SelectorFechas desde={fechas.desde} hasta={fechas.hasta} onCambiar={setFechas} />}
                </TopbarAdmin>
                <main className="layout-admin__contenido">
                    <Outlet context={{ pedidos, setPedidos, devoluciones, setDevoluciones, fechas }} />
                </main>
            </div>
        </div>
    );
}
