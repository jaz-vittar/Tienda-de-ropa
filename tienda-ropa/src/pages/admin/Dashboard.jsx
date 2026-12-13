import { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import EstadoBadge from '../../components/ui/EstadoBadge';
import Pestanias from '../../components/ui/Pestanias';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import TarjetaMetrica from '../../components/admin/TarjetaMetrica';
import GraficoVentas from '../../components/admin/GraficoVentas';
import ListaProductosResumen from '../../components/admin/ListaProductosResumen';
import TablaAdmin from '../../components/admin/TablaAdmin';
import {
    configuracionInicial, masVendidosAdmin, metricas, productosAdmin,
} from '../../datos/admin';
import { useSesion } from '../../hooks/useSesion';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/admin/paginas/dashboard.css';

const periodos = [
    { valor: 'hoy', texto: 'Hoy' },
    { valor: 'mes', texto: 'Este mes' },
    { valor: 'anio', texto: 'Este año' },
];

const unidades = { hoy: 'en miles de $, por hora', mes: 'en miles de $', anio: 'en miles de $, por mes' };
const tituloGrafico = { hoy: 'Ventas de hoy', mes: 'Ventas por día', anio: 'Ventas por mes' };

// "sábado 12 de diciembre"
const fechaDeHoy = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');

// La variante con menos unidades de cada producto activo; se muestran las 4 más bajas
const stockBajo = productosAdmin
    .filter((p) => p.activo)
    .map((p) => {
        const [clave, n] = Object.entries(p.stock).sort((a, b) => a[1] - b[1])[0];
        const [color, talle] = clave.split('|');
        return { id: p.slug, nombre: p.nombre, detalle: talle === 'Único' ? color : `${color} · ${talle}`, imagen: p.fotos[color]?.[0] ?? p.imagen, n };
    })
    .filter((v) => v.n <= configuracionInicial.stockMinimo)
    .sort((a, b) => a.n - b.n)
    .slice(0, 4)
    .map((v) => ({ ...v, badge: { texto: `${v.n} u.`, tono: v.n === 0 ? 'error' : 'alerta' } }));

const masVendidos = masVendidosAdmin.map(({ slug, unidades: u }) => {
    const p = productosAdmin.find((pr) => pr.slug === slug);
    return { id: slug, nombre: p.nombre, imagen: p.imagen, valor: `${u} u.` };
});

export default function Dashboard() {
    const navigate = useNavigate();
    const { pedidos } = useOutletContext();
    const [periodo, setPeriodo] = useState('mes');
    // Pedidos que todavía hay que preparar o despachar
    const porPreparar = pedidos.filter((p) => ['Pagado', 'En preparación'].includes(p.estado)).length;
    const datos = metricas[periodo];
    const { usuario } = useSesion();
    const nombre = usuario.nombre.split(' ')[0];

    const columnas = [
        { clave: 'numero', titulo: 'Pedido', render: (p) => <strong className="dashboard__numero">{p.numero}</strong> },
        { clave: 'cliente', titulo: 'Cliente', render: (p) => p.cliente.nombre },
        { clave: 'total', titulo: 'Total', render: (p) => formatoPrecio(p.total) },
        { clave: 'estado', titulo: 'Estado', render: (p) => <EstadoBadge estado={p.estado} /> },
        {
            clave: 'ver', titulo: <span className="visually-hidden">Acciones</span>, alinear: 'der',
            render: (p) => <Link to={`/admin/pedidos/${p.numero}`} className="btn btn--contorno btn--chico" onClick={(e) => e.stopPropagation()}>Ver</Link>,
        },
    ];

    return (
        <div className="dashboard">
            <EncabezadoPagina seccion={fechaDeHoy} titulo={`Hola, ${nombre}`}>
                <Link to="/admin/productos/nuevo" className="btn">
                    <Icono nombre="mas" tamanio={16} /> Nuevo producto
                </Link>
            </EncabezadoPagina>

            <Pestanias opciones={periodos} valor={periodo} onCambiar={setPeriodo} etiqueta="Período" className="chips-admin" />

            <div className="grilla-metricas">
                <TarjetaMetrica etiqueta="Ventas" valor={datos.ventas} icono="grafico" destacada variacion={{ texto: datos.ventasVariacion }} />
                <TarjetaMetrica etiqueta="Pedidos" valor={datos.pedidos} icono="bolsa" variacion={{ texto: datos.pedidosVariacion }} />
                <TarjetaMetrica etiqueta="Ticket promedio" valor={datos.ticket} icono="tarjeta" />
                <TarjetaMetrica etiqueta="Por preparar" valor={porPreparar} icono="caja" />
            </div>

            <div className="dashboard__grilla">
                <GraficoVentas
                    titulo={tituloGrafico[periodo]}
                    unidad={unidades[periodo]}
                    datos={datos.grafico.map(([etiqueta, valor]) => ({ etiqueta, valor }))}
                />
                <ListaProductosResumen titulo="Más vendidos" items={masVendidos} />

                <section className="dashboard__pedidos" aria-labelledby="titulo-ultimos">
                    <div className="dashboard__cabecera">
                        <h2 id="titulo-ultimos">Últimos pedidos</h2>
                        <Link to="/admin/pedidos" className="etiqueta dashboard__ver-todos">Ver todos</Link>
                    </div>
                    <TablaAdmin
                        titulo="Últimos pedidos"
                        columnas={columnas}
                        filas={pedidos.slice(0, 5)}
                        claveFila="numero"
                        onFila={(p) => navigate(`/admin/pedidos/${p.numero}`)}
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
