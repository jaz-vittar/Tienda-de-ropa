import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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
import { ESTADOS_PEDIDO, admin, puedeCancelar, siguienteEstado, textoEstado, useApi, vistaPedido } from '../../api';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/admin/paginas/pedidos.css';

const textoEntrega = { domicilio: 'Envío a domicilio', sucursal: 'Envío a sucursal', retiro: 'Retiro en local' };
const pasos = ESTADOS_PEDIDO.map(textoEstado);

const motivosCancelacion = [
    'La clienta pidió cancelarlo',
    'No se recibió el pago',
    'Sin stock de alguna prenda',
    'Otro motivo',
];

// /admin/pedidos/:numero  (el número es el id del pedido en la API)
export default function DetallePedidoAdmin() {
    const { numero } = useParams();
    const respuesta = useApi(() => admin.pedido(numero), [numero]);
    // Después de un cambio de estado se muestra lo que devolvió la API (sin volver a pedirlo)
    const [actualizado, setActualizado] = useState(null);
    const [seguimiento, setSeguimiento] = useState('');
    const [cancelar, setCancelar] = useState(false);
    const [motivo, setMotivo] = useState(motivosCancelacion[0]);
    const [enviando, setEnviando] = useState(false);
    const [aviso, setAviso] = useState('');
    // La nota interna todavía no tiene lugar en la API: queda solo mientras la página está abierta
    const [nota, setNota] = useState('');

    const crudo = actualizado?.numero === numero ? actualizado : respuesta.datos;

    if (!crudo) {
        if (respuesta.error?.status === 404 || respuesta.error?.codigo === 'DATOS_INVALIDOS') {
            return <NoEncontradaAdmin titulo="No encontramos ese pedido" texto="Revisá el número o buscalo en el listado de pedidos." />;
        }
        return (
            <div className="detalle-pedido-admin">
                <EncabezadoPagina seccion={<><Link to="/admin/pedidos">Pedidos</Link> / Detalle</>} titulo={`Pedido #${numero}`} />
                {respuesta.error
                    ? (
                        <Aviso tipo="error">
                            {respuesta.error.mensaje ?? 'No pudimos cargar el pedido.'}{' '}
                            <button type="button" className="btn btn--contorno btn--chico" onClick={respuesta.recargar}>Reintentar</button>
                        </Aviso>
                    )
                    : <p>Cargando pedido…</p>}
            </div>
        );
    }

    const pedido = vistaPedido(crudo);
    const codigo = pedido.codigoEstado;
    const cancelado = codigo === 'cancelado';
    const siguiente = siguienteEstado(codigo);
    const actual = codigo === 'entregado' ? pasos.length : Math.max(0, ESTADOS_PEDIDO.indexOf(codigo));
    const nombre = pedido.cliente.nombre.split(' ')[0];
    const seguimientoGuardado = crudo.historial?.find((h) => h.estado === 'enviado')?.nota;

    // Llama a la API y muestra el pedido como quedó. Si el cambio no se puede (409), muestra el motivo.
    const pasarA = async (estado, notaCambio, textoOk) => {
        setEnviando(true);
        try {
            const { pedido: nuevo } = await admin.cambiarEstado(pedido.id, estado, notaCambio || undefined);
            setActualizado(nuevo);
            setAviso(textoOk);
            return true;
        } catch (e) {
            setAviso(e.mensaje ?? 'No pudimos cambiar el estado. Probá de nuevo.');
            return false;
        } finally {
            setEnviando(false);
        }
    };

    const avanzar = async () => {
        const nro = siguiente === 'enviado' ? seguimiento.trim() : '';
        if (await pasarA(siguiente, nro && `Seguimiento ${nro}`, `El pedido pasó a "${textoEstado(siguiente)}".`)) setSeguimiento('');
    };

    const confirmarCancelacion = async () => {
        if (await pasarA('cancelado', motivo, `Cancelamos el pedido #${pedido.numero}. Las prendas volvieron al stock.`)) setCancelar(false);
    };

    const guardarNota = (texto) => {
        setNota(texto);
        setAviso('Anotamos la nota.');
    };

    const estadoPago = pedido.estadoPago === 'aprobado' ? 'Pagado' : cancelado ? 'Cancelado' : 'Pendiente';

    return (
        <div className="detalle-pedido-admin">
            <EncabezadoPagina seccion={<><Link to="/admin/pedidos">Pedidos</Link> / Detalle</>} titulo={`Pedido #${pedido.numero}`}>
                <button type="button" className="btn btn--contorno" onClick={() => window.print()}>
                    <Icono nombre="impresora" tamanio={16} /> Imprimir remito
                </button>
                {puedeCancelar(codigo) && (
                    <button type="button" className="btn btn--contorno detalle-pedido-admin__cancelar" onClick={() => setCancelar(true)} disabled={enviando}>
                        Cancelar pedido
                    </button>
                )}
            </EncabezadoPagina>

            <div className="detalle-pedido-admin__grilla">
                <div className="detalle-pedido-admin__principal">
                    <SeccionAdmin titulo="Estado" extra={<EstadoBadge estado={pedido.estado} />}>
                        <PasosEstadoPedido pasos={pasos} actual={actual} cancelado={cancelado} />

                        {cancelado && <Aviso tipo="error">Este pedido está cancelado. Ya no se puede cambiar de estado.</Aviso>}

                        {siguiente && !cancelado && (
                            <>
                                <div className="detalle-pedido-admin__avanzar">
                                    {siguiente === 'enviado' && (
                                        <Campo
                                            className="detalle-pedido-admin__seguimiento"
                                            aria-label="Número de seguimiento (opcional)"
                                            placeholder="Nº de seguimiento (opcional)"
                                            value={seguimiento}
                                            onChange={(e) => setSeguimiento(e.target.value)}
                                        />
                                    )}
                                    <button type="button" className="btn" onClick={avanzar} disabled={enviando}>
                                        {enviando ? 'Guardando...'
                                            : codigo === 'pendiente_pago' && pedido.metodoPago === 'transferencia' ? 'Confirmar pago'
                                                : `Pasar a ${textoEstado(siguiente)}`}
                                        <Icono nombre="flechaDer" tamanio={16} />
                                    </button>
                                </div>
                                <p className="detalle-pedido-admin__nota">
                                    Solo se puede pasar al estado siguiente. Cada cambio queda guardado en el historial.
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
                            <div>
                                <dt>Descuento{pedido.cupon && ` (${pedido.cupon})`}</dt>
                                <dd>{pedido.descuento ? `− ${formatoPrecio(pedido.descuento)}` : '—'}</dd>
                            </div>
                            <div className="detalle-pedido-admin__total"><dt>Total</dt><dd>{formatoPrecio(pedido.total)}</dd></div>
                        </dl>
                    </SeccionAdmin>

                    <SeccionAdmin titulo="Historial">
                        <Historial eventos={pedido.historial ?? []} />
                    </SeccionAdmin>
                </div>

                <aside className="detalle-pedido-admin__lateral">
                    <TarjetaInfo titulo="Cliente">
                        <p className="detalle-pedido-admin__cliente">{pedido.cliente.nombre}</p>
                        <p>{pedido.cliente.email}</p>
                        {pedido.cliente.telefono && <p>{pedido.cliente.telefono}</p>}
                        {!pedido.cliente.id && <p className="detalle-pedido-admin__nota">Compró sin cuenta</p>}
                    </TarjetaInfo>

                    <TarjetaInfo titulo="Entrega">
                        <p>{textoEntrega[pedido.tipoEnvio] ?? pedido.entrega}</p>
                        {pedido.direccion.map((linea) => <p key={linea}>{linea}</p>)}
                        {seguimientoGuardado && <p className="detalle-pedido-admin__nota">{seguimientoGuardado}</p>}
                    </TarjetaInfo>

                    <TarjetaInfo titulo="Pago">
                        <p>{pedido.pago}</p>
                        <div><EstadoBadge estado={estadoPago} /></div>
                    </TarjetaInfo>

                    <NotaInterna key={nota} valorInicial={nota} onGuardar={guardarNota} />
                </aside>
            </div>

            <ModalAdmin
                abierto={cancelar}
                onCerrar={() => setCancelar(false)}
                titulo={`Cancelar #${pedido.numero}`}
                onEnviar={confirmarCancelacion}
                acciones={(
                    <>
                        <button type="button" className="btn btn--contorno btn--chico" onClick={() => setCancelar(false)}>Volver</button>
                        <button type="submit" className="btn btn--chico" disabled={enviando}>{enviando ? 'Cancelando...' : 'Cancelar pedido'}</button>
                    </>
                )}
            >
                <p>
                    Las prendas vuelven al stock.
                    {estadoPago === 'Pagado' && ` El reintegro a ${nombre} se hace por el mismo medio de pago.`}
                </p>
                <Campo etiqueta="Motivo" tipo="select" opciones={motivosCancelacion} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
            </ModalAdmin>

            <Notificacion visible={Boolean(aviso)} onCerrar={() => setAviso('')}>{aviso}</Notificacion>
        </div>
    );
}
