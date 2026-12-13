import { Link, useNavigate } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import EstadoBadge from '../../components/ui/EstadoBadge';
import EstadoVacio from '../../components/ui/EstadoVacio';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import TarjetaMetrica from '../../components/admin/TarjetaMetrica';
import GraficoVentas from '../../components/admin/GraficoVentas';
import ListaProductosResumen from '../../components/admin/ListaProductosResumen';
import TablaAdmin from '../../components/admin/TablaAdmin';
import { productos as catalogoLocal, fotoDe } from '../../datos/catalogo';
import { admin, catalogo, textoEstado, useApi } from '../../api';
import { useSesion } from '../../hooks/useSesion';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/admin/paginas/dashboard.css';

// "sábado 12 de diciembre"
const fechaDeHoy = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');

// El stock bajo de la API no trae foto: se busca en el catálogo del front por nombre
const fotoDeVariante = (nombre, color) => {
    const local = catalogoLocal.find((p) => p.nombre === nombre);
    return local ? fotoDe(local.slug, color) : null;
};

export default function Dashboard() {
    const navigate = useNavigate();
    const { usuario } = useSesion();
    const nombre = usuario.nombre.split(' ')[0];

    const resumen = useApi(() => admin.dashboard(), []);
    const ultimos = useApi(() => admin.pedidos({ porPagina: 5 }), []);
    const elegidos = useApi(() => catalogo.productos({ categoria: 'mas-vendidos', porPagina: 5 }), []);
    const datos = resumen.datos;

    // Las 4 variantes con menos unidades (la API manda las que tienen 2 o menos)
    const stockBajo = (datos?.stockBajo ?? []).slice(0, 4).map((v) => ({
        id: `${v.productoId}|${v.color}|${v.talle}`,
        nombre: v.nombre,
        detalle: v.talle === 'Único' ? v.color : `${v.color} · ${v.talle}`,
        imagen: fotoDeVariante(v.nombre, v.color),
        badge: { texto: `${v.stock} u.`, tono: v.stock === 0 ? 'error' : 'alerta' },
    }));

    const masElegidos = (elegidos.datos?.productos ?? []).map((p) => ({
        id: p.id, nombre: p.nombre, imagen: p.imagen, valor: formatoPrecio(p.precioOferta ?? p.precio),
    }));

    // Últimos 30 días, en miles de $. Etiqueta: el día del mes
    const grafico = (datos?.ventasPorDia ?? []).map((d) => ({
        etiqueta: String(Number(d.fecha.slice(8, 10))),
        valor: Math.round(d.total / 1000),
    }));

    const columnas = [
        { clave: 'numero', titulo: 'Pedido', render: (p) => <strong className="dashboard__numero">#{p.numero}</strong> },
        { clave: 'cliente', titulo: 'Cliente', render: (p) => p.cliente?.nombre },
        { clave: 'total', titulo: 'Total', render: (p) => formatoPrecio(p.total) },
        { clave: 'estado', titulo: 'Estado', render: (p) => <EstadoBadge estado={textoEstado(p.estado)} /> },
        {
            clave: 'ver', titulo: <span className="visually-hidden">Acciones</span>, alinear: 'der',
            render: (p) => <Link to={`/admin/pedidos/${p.numero}`} className="btn btn--contorno btn--chico" onClick={(e) => e.stopPropagation()}>Ver</Link>,
        },
    ];

    const valor = (n, dinero = true) => (datos ? (dinero ? formatoPrecio(n) : n) : '…');

    return (
        <div className="dashboard">
            <EncabezadoPagina seccion={fechaDeHoy} titulo={`Hola, ${nombre}`}>
                <Link to="/admin/productos/nuevo" className="btn">
                    <Icono nombre="mas" tamanio={16} /> Nuevo producto
                </Link>
            </EncabezadoPagina>

            {resumen.error ? (
                <EstadoVacio icono="cambio" titulo="No pudimos cargar el resumen" texto={resumen.error.mensaje}>
                    <button type="button" className="btn" onClick={resumen.recargar}>Reintentar</button>
                </EstadoVacio>
            ) : (
                <div className="grilla-metricas">
                    <TarjetaMetrica etiqueta="Ventas de hoy" valor={valor(datos?.ventasHoy)} icono="grafico" destacada />
                    <TarjetaMetrica etiqueta="Ventas del mes" valor={valor(datos?.ventasMes)} icono="bolsa" />
                    <TarjetaMetrica etiqueta="Ticket promedio del mes" valor={valor(datos?.ticketPromedio)} icono="tarjeta" />
                    <TarjetaMetrica etiqueta="Por preparar" valor={valor(datos?.pedidosPendientes, false)} icono="caja" />
                </div>
            )}

            <div className="dashboard__grilla">
                <GraficoVentas titulo="Ventas de los últimos 30 días" unidad="en miles de $, por día" datos={grafico} />
                <ListaProductosResumen titulo="Más elegidos" items={masElegidos} />

                <section className="dashboard__pedidos" aria-labelledby="titulo-ultimos">
                    <div className="dashboard__cabecera">
                        <h2 id="titulo-ultimos">Últimos pedidos</h2>
                        <Link to="/admin/pedidos" className="etiqueta dashboard__ver-todos">Ver todos</Link>
                    </div>
                    <TablaAdmin
                        titulo="Últimos pedidos"
                        columnas={columnas}
                        filas={ultimos.datos?.pedidos ?? []}
                        claveFila="numero"
                        onFila={(p) => navigate(`/admin/pedidos/${p.numero}`)}
                        vacio={ultimos.error ? 'No pudimos cargar los pedidos.' : ultimos.datos ? 'Todavía no hay pedidos.' : 'Cargando pedidos…'}
                    />
                </section>

                <ListaProductosResumen
                    titulo="Stock bajo"
                    items={stockBajo}
                    alerta
                    accion={<Link to="/admin/productos?filtro=stock-bajo" className="btn btn--contorno btn--chico lista-resumen__accion">Reponer stock</Link>}
                />
            </div>
        </div>
    );
}
