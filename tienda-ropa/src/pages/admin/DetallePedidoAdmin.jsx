import { useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import Campo from '../../components/ui/Campo';
import Aviso from '../../components/ui/Aviso';
import EstadoBadge from '../../components/ui/EstadoBadge';
import Notificacion from '../../components/ui/Notificacion';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import SeccionAdmin from '../../components/admin/SeccionAdmin';
import TarjetaInfo from '../../components/admin/TarjetaInfo';
import PasosEstadoPedido from '../../components/admin/PasosEstadoPedido';
import LineaProductoPedido from '../../components/admin/LineaProductoPedido';
import Historial from '../../components/admin/Historial';
import NotaInterna from '../../components/admin/NotaInterna';
import ModalAdmin from '../../components/admin/ModalAdmin';
import NoEncontradaAdmin from './NoEncontradaAdmin';
import { historialDe } from '../../datos/admin';
import { useSesion } from '../../hooks/useSesion';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/admin/paginas/pedidos.css';

const textoEntrega = { Domicilio: 'Envío a domicilio', Sucursal: 'Envío a sucursal', 'Retiro en local': 'Retiro en local' };

const motivosCancelacion = [
    'La clienta pidió cancelarlo',
    'No se recibió el pago',
    'Sin stock de alguna prenda',
    'Otro motivo',
];

// '10/12 14:32' de ahora
const ahora = () => {
    const d = new Date();
    const dos = (n) => String(n).padStart(2, '0');
    return `${dos(d.getDate())}/${dos(d.getMonth() + 1)} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
};

// /admin/pedidos/:numero
export default function DetallePedidoAdmin() {
    const { numero } = useParams();
    const { pedidos, setPedidos } = useOutletContext();
    const { usuario } = useSesion();
    const pedido = pedidos.find((p) => p.numero === numero);
    const [seguimiento, setSeguimiento] = useState('');
    const [cancelar, setCancelar] = useState(false);
    const [motivo, setMotivo] = useState(motivosCancelacion[0]);
    const [aviso, setAviso] = useState('');

    if (!pedido) {
        return <NoEncontradaAdmin titulo="No encontramos ese pedido" texto="Revisá el número o buscalo en el listado de pedidos." />;
    }

    const pasos = ['Pendiente de pago', 'Pagado', 'En preparación', pedido.entrega === 'Retiro en local' ? 'Listo para retirar' : 'Enviado', 'Entregado'];
    const cancelado = pedido.estado === 'Cancelado';
    const actual = Math.max(0, pasos.indexOf(pedido.estado));
    const siguiente = cancelado ? null : pasos[actual + 1];
    const historial = pedido.historial ?? historialDe(pedido);
    const nombre = pedido.cliente.nombre.split(' ')[0];

    // Cambia el pedido y suma el movimiento al historial
    const actualizar = (cambios, texto) => setPedidos((lista) => lista.map((p) => (p.numero === pedido.numero
        ? {
            ...p,
            ...cambios,
            historial: texto
                ? [{ id: `h-${Date.now()}`, fecha: ahora(), texto, autor: usuario.nombre }, ...(p.historial ?? historialDe(p))]
                : p.historial,
        }
        : p)));

    const avanzar = () => {
        const conSeguimiento = siguiente === 'Enviado' && seguimiento.trim();
        actualizar(
            { estado: siguiente, ...(conSeguimiento ? { seguimiento: seguimiento.trim() } : {}) },
            `Pasó a ${siguiente}${conSeguimiento ? ` · seguimiento ${seguimiento.trim()}` : ''}`,
        );
        setSeguimiento('');
        setAviso(`El pedido pasó a "${siguiente}". Le avisamos a ${nombre} por email.`);
    };

    const confirmarCancelacion = () => {
        actualizar({ estado: 'Cancelado' }, `Cancelado: ${motivo.toLowerCase()}`);
        setCancelar(false);
        setAviso(`Cancelamos el pedido ${pedido.numero}. Le avisamos a ${nombre} por email.`);
    };

    const guardarNota = (nota) => {
        actualizar({ nota }, null);
        setAviso('Guardamos la nota.');
    };

    const estadoPago = pedido.estado === 'Pendiente de pago' ? 'Pendiente' : cancelado && pedido.pago === 'Transferencia' ? 'Cancelado' : 'Pagado';

    return (
        <div className="detalle-pedido-admin">
            <EncabezadoPagina seccion={<><Link to="/admin/pedidos">Pedidos</Link> / Detalle</>} titulo={`Pedido ${pedido.numero}`}>
                <button type="button" className="btn btn--contorno" onClick={() => window.print()}>
                    <Icono nombre="impresora" tamanio={16} /> Imprimir remito
                </button>
                {!cancelado && pedido.estado !== 'Entregado' && (
                    <button type="button" className="btn btn--contorno detalle-pedido-admin__cancelar" onClick={() => setCancelar(true)}>
                        Cancelar pedido
                    </button>
                )}
            </EncabezadoPagina>

            <div className="detalle-pedido-admin__grilla">
                <div className="detalle-pedido-admin__principal">
                    <SeccionAdmin titulo="Estado" extra={<EstadoBadge estado={pedido.estado} />}>
                        <PasosEstadoPedido pasos={pasos} actual={pedido.estado === 'Entregado' ? pasos.length : actual} cancelado={cancelado} />

                        {cancelado && <Aviso tipo="error">Este pedido está cancelado. Ya no se puede cambiar de estado.</Aviso>}

                        {siguiente && (
                            <>
                                <div className="detalle-pedido-admin__avanzar">
                                    {siguiente === 'Enviado' && (
                                        <Campo
                                            className="detalle-pedido-admin__seguimiento"
                                            aria-label="Número de seguimiento (opcional)"
                                            placeholder="Nº de seguimiento (opcional)"
                                            value={seguimiento}
                                            onChange={(e) => setSeguimiento(e.target.value)}
                                        />
                                    )}
                                    <button type="button" className="btn" onClick={avanzar}>
                                        {pedido.estado === 'Pendiente de pago' && pedido.pago === 'Transferencia' ? 'Confirmar pago' : `Pasar a ${siguiente}`}
                                        <Icono nombre="flechaDer" tamanio={16} />
                                    </button>
                                </div>
                                <p className="detalle-pedido-admin__nota">
                                    Solo se puede pasar al estado siguiente. Cada cambio se guarda en el historial y le manda un email a la clienta.
                                </p>
                            </>
                        )}
                    </SeccionAdmin>

                    <SeccionAdmin titulo="Productos">
                        <div className="detalle-pedido-admin__lineas">
                            {pedido.items.map((item) => <LineaProductoPedido key={item.id} producto={item} />)}
                        </div>
                        <dl className="detalle-pedido-admin__totales">
                            <div><dt>Subtotal</dt><dd>{formatoPrecio(pedido.subtotal)}</dd></div>
                            <div><dt>Envío</dt><dd>{pedido.envio ? formatoPrecio(pedido.envio) : 'Gratis'}</dd></div>
                            <div><dt>Descuento</dt><dd>{pedido.descuento ? `− ${formatoPrecio(pedido.descuento)}` : '—'}</dd></div>
                            <div className="detalle-pedido-admin__total"><dt>Total</dt><dd>{formatoPrecio(pedido.total)}</dd></div>
                        </dl>
                    </SeccionAdmin>

                    <SeccionAdmin titulo="Historial">
                        <Historial eventos={historial} />
                    </SeccionAdmin>
                </div>

                <aside className="detalle-pedido-admin__lateral">
                    <TarjetaInfo titulo="Cliente">
                        <p className="detalle-pedido-admin__cliente">{pedido.cliente.nombre}</p>
                        <p>{pedido.cliente.email}</p>
                        <p>{pedido.cliente.telefono} · DNI {pedido.cliente.dni}</p>
                        <Link to={`/admin/clientes?id=${pedido.cliente.id}`}>Ver ficha de cliente</Link>
                    </TarjetaInfo>

                    <TarjetaInfo titulo="Entrega">
                        <p>{textoEntrega[pedido.entrega]}</p>
                        {pedido.direccion.map((linea) => <p key={linea}>{linea}</p>)}
                        {pedido.seguimiento && <p className="detalle-pedido-admin__nota">Seguimiento: {pedido.seguimiento}</p>}
                    </TarjetaInfo>

                    <TarjetaInfo titulo="Pago">
                        <p>{pedido.pagoDetalle}</p>
                        {pedido.idPago && <p>ID de pago {pedido.idPago}</p>}
                        <div><EstadoBadge estado={estadoPago} /></div>
                    </TarjetaInfo>

                    <NotaInterna key={pedido.nota} valorInicial={pedido.nota} onGuardar={guardarNota} />
                </aside>
            </div>

            <ModalAdmin
                abierto={cancelar}
                onCerrar={() => setCancelar(false)}
                titulo={`Cancelar ${pedido.numero}`}
                onEnviar={confirmarCancelacion}
                acciones={(
                    <>
                        <button type="button" className="btn btn--contorno btn--chico" onClick={() => setCancelar(false)}>Volver</button>
                        <button type="submit" className="btn btn--chico">Cancelar pedido</button>
                    </>
                )}
            >
                <p>
                    Las prendas vuelven al stock y le mandamos un email a {nombre}.
                    {estadoPago === 'Pagado' && ' El reintegro se hace por el mismo medio de pago.'}
                </p>
                <Campo etiqueta="Motivo" tipo="select" opciones={motivosCancelacion} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
            </ModalAdmin>

            <Notificacion visible={Boolean(aviso)} onCerrar={() => setAviso('')}>{aviso}</Notificacion>
        </div>
    );
}
