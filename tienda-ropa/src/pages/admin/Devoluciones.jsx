import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import Campo from '../../components/ui/Campo';
import Pestanias from '../../components/ui/Pestanias';
import Notificacion from '../../components/ui/Notificacion';
import EstadoVacio from '../../components/ui/EstadoVacio';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import TarjetaDevolucion from '../../components/admin/TarjetaDevolucion';
import ModalAdmin from '../../components/admin/ModalAdmin';
import { productosAdmin } from '../../datos/admin';
import { fotoDe } from '../../datos/catalogo';

const filtros = [
    { valor: 'todas', texto: 'Todas' },
    { valor: 'Pendiente', texto: 'Pendiente' },
    { valor: 'Aprobada', texto: 'Aprobada' },
    { valor: 'Rechazada', texto: 'Rechazada' },
    { valor: 'Arrepentimiento', texto: 'Arrepentimiento' },
];

const motivosRechazo = [
    'La prenda tiene uso o le falta la etiqueta',
    'Pasaron más de 30 días desde la compra',
    'Sin stock del talle o color pedido',
    'Otro motivo',
];

const nombreProducto = (slug) => productosAdmin.find((p) => p.slug === slug)?.nombre;

// /admin/devoluciones  (cambios, devoluciones y arrepentimientos)
export default function Devoluciones() {
    const { devoluciones, setDevoluciones } = useOutletContext();
    const [filtro, setFiltro] = useState('todas');
    const [rechazando, setRechazando] = useState(false);
    const [elegida, setElegida] = useState({});
    const [motivo, setMotivo] = useState(motivosRechazo[0]);
    const [aviso, setAviso] = useState('');

    const visibles = devoluciones.filter((d) => {
        if (filtro === 'todas') return true;
        if (filtro === 'Arrepentimiento') return d.tipo === 'Arrepentimiento';
        return d.estado === filtro;
    });

    const cambiarEstado = (id, estado) => setDevoluciones((lista) => lista.map((d) => (d.id === id ? { ...d, estado } : d)));

    const aprobar = (d) => {
        cambiarEstado(d.id, 'Aprobada');
        setAviso(d.tipo === 'Cambio'
            ? `Aprobamos ${d.id}. La prenda vuelve al stock y le avisamos a ${d.cliente.split(' ')[0]} para coordinar el cambio.`
            : `Aprobamos ${d.id}. La prenda vuelve al stock y se inicia el reintegro.`);
    };

    const abrirRechazo = (d) => {
        setElegida(d);
        setMotivo(motivosRechazo[0]);
        setRechazando(true);
    };

    const rechazar = () => {
        cambiarEstado(elegida.id, 'Rechazada');
        setRechazando(false);
        setAviso(`Rechazamos ${elegida.id}. Le mandamos el motivo a ${elegida.cliente?.split(' ')[0]} por email.`);
    };

    return (
        <div className="devoluciones-admin">
            <EncabezadoPagina seccion="Postventa" titulo="Devoluciones" />

            <Pestanias opciones={filtros} valor={filtro} onCambiar={setFiltro} etiqueta="Filtrar devoluciones" className="chips-admin" />

            {visibles.length ? (
                <ul className="lista-devoluciones">
                    {visibles.map((d) => (
                        <li key={d.id}>
                            <TarjetaDevolucion
                                devolucion={{ ...d, producto: nombreProducto(d.producto), imagen: fotoDe(d.producto) }}
                                onAprobar={() => aprobar(d)}
                                onRechazar={() => abrirRechazo(d)}
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                <EstadoVacio icono="devolucion" titulo="No hay solicitudes acá" texto="Cuando una clienta pida un cambio o una devolución, aparece en esta lista." />
            )}

            <ModalAdmin
                abierto={rechazando}
                onCerrar={() => setRechazando(false)}
                titulo={`Rechazar ${elegida.id ?? ''}`}
                onEnviar={rechazar}
                acciones={(
                    <>
                        <button type="button" className="btn btn--contorno btn--chico" onClick={() => setRechazando(false)}>Volver</button>
                        <button type="submit" className="btn btn--chico">Rechazar</button>
                    </>
                )}
            >
                <p>Le mandamos un email a {elegida.cliente} con el motivo. La prenda no vuelve al stock.</p>
                <Campo etiqueta="Motivo" tipo="select" opciones={motivosRechazo} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
            </ModalAdmin>

            <Notificacion visible={Boolean(aviso)} onCerrar={() => setAviso('')}>{aviso}</Notificacion>
        </div>
    );
}
