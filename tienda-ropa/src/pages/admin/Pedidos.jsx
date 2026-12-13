import { useId, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import Campo from '../../components/ui/Campo';
import EstadoBadge from '../../components/ui/EstadoBadge';
import Paginacion from '../../components/ui/Paginacion';
import BuscadorPill from '../../components/ui/BuscadorPill';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import TablaAdmin from '../../components/admin/TablaAdmin';
import { descargarCsv } from '../../datos/admin';
import { ESTADOS, admin, diaLocal, fechaHora, useApi, vistaPedido } from '../../api';
import { formatoPrecio, normalizar } from '../../utils/formato';
import '../../styles/admin/paginas/pedidos.css';

const porPagina = 10;
const estados = Object.values(ESTADOS);
const medios = [
    { valor: '', texto: 'Todos los medios' },
    { valor: 'Tarjeta', texto: 'Tarjeta' },
    { valor: 'Transferencia', texto: 'Transferencia' },
    { valor: 'Billetera', texto: 'Billetera virtual' },
];

// La API pagina de a 100 como máximo: se piden todas las páginas y se filtra acá
async function todosLosPedidos() {
    const primera = await admin.pedidos({ porPagina: 100 });
    const resto = await Promise.all(
        Array.from({ length: Math.max(0, primera.paginas - 1) }, (_, i) => admin.pedidos({ porPagina: 100, pagina: i + 2 })),
    );
    return [primera, ...resto].flatMap((r) => r.pedidos).map(vistaPedido);
}

// /admin/pedidos  (?estado=Pagado  ?q=1003)
export default function Pedidos() {
    const navigate = useNavigate();
    const idDesde = useId();
    const respuesta = useApi(todosLosPedidos, []);
    const pedidos = respuesta.datos ?? [];
    const [params, setParams] = useSearchParams();
    const [busqueda, setBusqueda] = useState(params.get('q') ?? '');
    const [desde, setDesde] = useState('');
    const [medio, setMedio] = useState('');
    const [pagina, setPagina] = useState(1);
    const estado = estados.includes(params.get('estado')) ? params.get('estado') : '';

    const cambiarEstado = (valor) => {
        setParams(valor ? { estado: valor } : {}, { replace: true, state: { mantenerScroll: true } });
        setPagina(1);
    };

    // Primero búsqueda, fecha y medio; los chips cuentan sobre eso
    const texto = normalizar(busqueda.trim());
    const sinEstado = pedidos.filter((p) => {
        if (texto && !normalizar(`${p.numero} ${p.cliente.nombre} ${p.cliente.email} ${p.cliente.telefono ?? ''}`).includes(texto)) return false;
        if (desde && diaLocal(p.fecha) < desde) return false;
        if (medio && p.pago !== medio) return false;
        return true;
    });
    const filtrados = estado ? sinEstado.filter((p) => p.estado === estado) : sinEstado;
    const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
    const paginaActual = Math.min(pagina, totalPaginas);
    const visibles = filtrados.slice((paginaActual - 1) * porPagina, paginaActual * porPagina);

    const chips = [
        { valor: '', texto: 'Todos', n: sinEstado.length },
        ...estados.map((e) => ({ valor: e, texto: e, n: sinEstado.filter((p) => p.estado === e).length })).filter((c) => c.n > 0 || c.valor === estado),
    ];

    const exportar = () => descargarCsv(`pedidos-hibia-${new Date().toISOString().slice(0, 10)}.csv`, [
        ['Pedido', 'Fecha', 'Cliente', 'Email', 'Teléfono', 'Prendas', 'Total', 'Pago', 'Entrega', 'Estado'],
        ...filtrados.map((p) => [p.numero, fechaHora(p.fecha), p.cliente.nombre, p.cliente.email, p.cliente.telefono ?? '', p.prendas, p.total, p.pago, p.entrega, p.estado]),
    ]);

    const columnas = [
        { clave: 'numero', titulo: 'Pedido', render: (p) => <strong className="pedidos-admin__numero">#{p.numero}</strong> },
        { clave: 'fecha', titulo: 'Fecha', render: (p) => fechaHora(p.fecha) },
        { clave: 'cliente', titulo: 'Cliente', render: (p) => p.cliente.nombre },
        { clave: 'prendas', titulo: 'Prendas', render: (p) => p.prendas },
        { clave: 'total', titulo: 'Total', render: (p) => formatoPrecio(p.total) },
        { clave: 'pago', titulo: 'Pago', render: (p) => p.pago },
        { clave: 'entrega', titulo: 'Entrega', render: (p) => p.entrega },
        { clave: 'estado', titulo: 'Estado', render: (p) => <EstadoBadge estado={p.estado} /> },
        {
            clave: 'ver', titulo: <span className="visually-hidden">Acciones</span>, alinear: 'der',
            render: (p) => (
                <Link to={`/admin/pedidos/${p.numero}`} className="btn btn--contorno btn--chico" onClick={(e) => e.stopPropagation()} aria-label={`Ver pedido ${p.numero}`}>
                    Ver
                </Link>
            ),
        },
    ];

    return (
        <div className="pedidos-admin">
            <EncabezadoPagina seccion="Ventas" titulo="Pedidos">
                <button type="button" className="btn btn--contorno" onClick={exportar} disabled={!filtrados.length}>
                    <Icono nombre="subir" tamanio={16} /> Exportar CSV
                </button>
            </EncabezadoPagina>

            <div className="pedidos-admin__chips" role="group" aria-label="Filtrar por estado">
                {chips.map((c) => (
                    <button
                        key={c.texto}
                        type="button"
                        className={`chip ${estado === c.valor ? 'chip--activo' : ''}`}
                        aria-pressed={estado === c.valor}
                        onClick={() => cambiarEstado(c.valor)}
                    >
                        {c.texto} <span className="pedidos-admin__cuenta">{c.n}</span>
                    </button>
                ))}
            </div>

            <div className="filtros-admin pedidos-admin__filtros">
                <BuscadorPill placeholder="Número, nombre, email o teléfono"valor={busqueda} onCambiar={(v) => { setBusqueda(v); setPagina(1); }} />
                <div className="pedidos-admin__fecha">
                    <label htmlFor={idDesde} className="visually-hidden">Desde el día</label>
                    <span className="pedidos-admin__desde" aria-hidden="true">Desde</span>
                    <input id={idDesde} type="date" className="input" value={desde} max="2026-12-31" onChange={(e) => { setDesde(e.target.value); setPagina(1); }} />
                </div>
                <div className="filtros-admin__select">
                    <Campo tipo="select" aria-label="Medio de pago" opciones={medios} value={medio} onChange={(e) => { setMedio(e.target.value); setPagina(1); }} />
                </div>
            </div>

            <TablaAdmin
                titulo="Pedidos"
                columnas={columnas}
                filas={visibles}
                claveFila="numero"
                onFila={(p) => navigate(`/admin/pedidos/${p.numero}`)}
                vacio={respuesta.error
                    ? <>No pudimos cargar los pedidos. <button type="button" className="btn btn--contorno btn--chico" onClick={respuesta.recargar}>Reintentar</button></>
                    : !respuesta.datos ? 'Cargando pedidos…'
                        : desde ? 'No hay pedidos con esos filtros. Probá con una fecha anterior.' : 'No hay pedidos con esos filtros.'}
            />

            {filtrados.length > porPagina && (
                <div className="pie-tabla">
                    <p>Mostrando {visibles.length} de {filtrados.length} pedidos</p>
                    <Paginacion pagina={paginaActual} total={totalPaginas} onCambiar={setPagina} />
                </div>
            )}
        </div>
    );
}
