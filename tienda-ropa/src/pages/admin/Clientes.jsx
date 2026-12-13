import { useRef, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import Paginacion from '../../components/ui/Paginacion';
import BuscadorPill from '../../components/ui/BuscadorPill';
import Notificacion from '../../components/ui/Notificacion';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import TablaAdmin from '../../components/admin/TablaAdmin';
import FichaCliente from '../../components/admin/FichaCliente';
import { CeldaPersona } from '../../components/admin/CeldasTabla';
import { clientesAdmin, descargarCsv } from '../../datos/admin';
import { formatoPrecio, normalizar } from '../../utils/formato';
import '../../styles/admin/paginas/clientes.css';

const porPagina = 10;

// /admin/clientes  (?q= busca, ?id=camila abre su ficha)
export default function Clientes() {
    const { pedidos } = useOutletContext();
    const [params, setParams] = useSearchParams();
    const [clientes, setClientes] = useState(clientesAdmin);
    const [busqueda, setBusqueda] = useState(params.get('q') ?? '');
    const [pagina, setPagina] = useState(1);
    const [aviso, setAviso] = useState('');
    const refFicha = useRef(null);

    const texto = normalizar(busqueda.trim());
    const filtrados = clientes.filter((c) => !texto
        || normalizar(`${c.nombre} ${c.email} ${c.dni} ${c.dni.replace(/\./g, '')}`).includes(texto));
    const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
    const paginaActual = Math.min(pagina, totalPaginas);
    const visibles = filtrados.slice((paginaActual - 1) * porPagina, paginaActual * porPagina);

    // La elegida (por ?id=) o la primera de la lista
    const elegida = clientes.find((c) => c.id === params.get('id')) ?? filtrados[0];

    const elegir = (cliente) => {
        setParams((p) => { p.set('id', cliente.id); return p; }, { replace: true, state: { mantenerScroll: true } });
        // En pantallas chicas la ficha queda abajo: la acercamos
        if (window.matchMedia('(max-width: 1100px)').matches) {
            requestAnimationFrame(() => refFicha.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        }
    };

    const cambiarNewsletter = (suscripta) => {
        setClientes((lista) => lista.map((c) => (c.id === elegida.id ? { ...c, newsletter: suscripta } : c)));
        setAviso(suscripta ? `${elegida.nombre} quedó suscripta al newsletter.` : `${elegida.nombre} ya no recibe el newsletter.`);
    };

    const exportar = () => {
        const suscriptas = clientes.filter((c) => c.newsletter);
        descargarCsv('suscriptas-newsletter-hibia.csv', [['Nombre', 'Email', 'Alta'], ...suscriptas.map((c) => [c.nombre, c.email, c.alta])]);
        setAviso(`Descargamos ${suscriptas.length} suscriptas.`);
    };

    const columnas = [
        { clave: 'cliente', titulo: 'Cliente', render: (c) => <CeldaPersona nombre={c.nombre} detalle={c.email} /> },
        { clave: 'alta', titulo: 'Alta', render: (c) => c.alta },
        { clave: 'compras', titulo: 'Compras', render: (c) => c.compras },
        { clave: 'total', titulo: 'Total gastado', render: (c) => <strong className="clientes-admin__total">{formatoPrecio(c.totalGastado)}</strong> },
    ];

    return (
        <div className="clientes-admin">
            <EncabezadoPagina seccion="Ventas" titulo="Clientes">
                <button type="button" className="btn btn--contorno" onClick={exportar}>
                    <Icono nombre="subir" tamanio={16} /> Exportar suscriptas al newsletter
                </button>
            </EncabezadoPagina>

            <div className="clientes-admin__grilla">
                <div className="clientes-admin__lista">
                    <div className="filtros-admin">
                        <BuscadorPill placeholder="Nombre, email o DNI" valor={busqueda} onCambiar={(v) => { setBusqueda(v); setPagina(1); }} />
                    </div>
                    <TablaAdmin
                        titulo="Clientes"
                        columnas={columnas}
                        filas={visibles}
                        onFila={elegir}
                        claseFila={(c) => (c.id === elegida?.id ? 'tabla-admin__fila--elegida' : '')}
                        vacio="No encontramos clientas con esa búsqueda."
                    />
                    {filtrados.length > porPagina && (
                        <div className="pie-tabla">
                            <p>Mostrando {visibles.length} de {filtrados.length} clientas</p>
                            <Paginacion pagina={paginaActual} total={totalPaginas} onCambiar={setPagina} />
                        </div>
                    )}
                </div>

                <div ref={refFicha} className="clientes-admin__ficha" aria-live="polite">
                    {elegida && (
                        <FichaCliente
                            cliente={elegida}
                            pedidos={pedidos.filter((p) => p.cliente.id === elegida.id)}
                            onNewsletter={cambiarNewsletter}
                        />
                    )}
                </div>
            </div>

            <Notificacion visible={Boolean(aviso)} onCerrar={() => setAviso('')}>{aviso}</Notificacion>
        </div>
    );
}
