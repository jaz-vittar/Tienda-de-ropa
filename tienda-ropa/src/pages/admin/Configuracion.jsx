import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import Campo from '../../components/ui/Campo';
import Interruptor from '../../components/ui/Interruptor';
import Pestanias from '../../components/ui/Pestanias';
import Notificacion from '../../components/ui/Notificacion';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import SeccionAdmin from '../../components/admin/SeccionAdmin';
import ItemLocal from '../../components/admin/ItemLocal';
import ModalAdmin from '../../components/admin/ModalAdmin';
import { configuracionInicial } from '../../datos/admin';
import { useTablaAngosta } from '../../hooks/useTablaAngosta';
import '../../styles/admin/paginas/configuracion.css';

const pestanias = [
    { valor: 'envios', texto: 'Envíos y locales' },
    { valor: 'pagos', texto: 'Pagos' },
    { valor: 'tienda', texto: 'Datos de la tienda' },
    { valor: 'emails', texto: 'Emails' },
];

const avisosEmail = [
    { clave: 'confirmacion', texto: 'Pedido recibido', detalle: 'Apenas la clienta termina la compra, con el resumen.' },
    { clave: 'pago', texto: 'Pago confirmado', detalle: 'Cuando se aprueba la tarjeta o llega la transferencia.' },
    { clave: 'enviado', texto: 'Pedido enviado', detalle: 'Con el número de seguimiento, si lo cargaste.' },
    { clave: 'retiro', texto: 'Listo para retirar', detalle: 'Con la dirección y el horario del local.' },
    { clave: 'carrito', texto: 'Bolsa abandonada', detalle: 'Recordatorio 24 h después si dejó productos en la bolsa.' },
];

const mediosPago = [
    { clave: 'tarjeta', texto: 'Tarjeta de crédito y débito' },
    { clave: 'cuotas3', texto: '3 cuotas sin interés' },
    { clave: 'cuotas6', texto: '6 cuotas sin interés' },
    { clave: 'billetera', texto: 'Billetera virtual' },
    { clave: 'transferencia', texto: 'Transferencia bancaria' },
];

const localVacio = { nombre: '', direccion: '', horario: '10 a 20 h', activo: true };

function validar(c) {
    const e = {};
    if (!(Number(c.envioGratisDesde) >= 0)) e.envioGratisDesde = 'Ingresá un monto.';
    if (!(Number(c.stockMinimo) >= 0)) e.stockMinimo = 'Ingresá un número.';
    if (c.pagos.transferencia && !/^\d{22}$/.test(c.pagos.cbu)) e.cbu = 'El CBU tiene 22 números.';
    if (!/^\S+@\S+\.\S+$/.test(c.tienda.email)) e.email = 'Revisá el email.';
    if (!c.tienda.nombre.trim()) e.nombre = 'Escribí el nombre de la tienda.';
    return e;
}

// En qué pestaña está cada error (para llevar ahí al guardar)
const pestaniaDe = { envioGratisDesde: 'envios', stockMinimo: 'envios', cbu: 'pagos', email: 'tienda', nombre: 'tienda' };

// /admin/configuracion  (?seccion=pagos|tienda|emails)
export default function Configuracion() {
    const [params, setParams] = useSearchParams();
    // La tabla de zonas pasa a tarjetas cuando no entra (celulares)
    const [refZonas, zonasAngosta] = useTablaAngosta();
    const seccion = pestanias.some((p) => p.valor === params.get('seccion')) ? params.get('seccion') : 'envios';
    const [config, setConfig] = useState(configuracionInicial);
    const [errores, setErrores] = useState({});
    const [abierto, setAbierto] = useState(false);
    const [local, setLocal] = useState(localVacio);
    const [aviso, setAviso] = useState('');

    const cambiarSeccion = (valor) => setParams(valor === 'envios' ? {} : { seccion: valor }, { replace: true, state: { mantenerScroll: true } });

    const cambiar = (campo, valor) => {
        setConfig((c) => ({ ...c, [campo]: valor }));
        setErrores((e) => ({ ...e, [campo]: undefined }));
    };
    const cambiarEn = (grupo, campo, valor) => {
        setConfig((c) => ({ ...c, [grupo]: { ...c[grupo], [campo]: valor } }));
        setErrores((e) => ({ ...e, [campo]: undefined }));
    };

    // Zonas de envío
    const cambiarZona = (id, campo, valor) => setConfig((c) => ({ ...c, zonas: c.zonas.map((z) => (z.id === id ? { ...z, [campo]: valor } : z)) }));
    const agregarZona = () => {
        const id = `z-${Date.now()}`;
        setConfig((c) => ({ ...c, zonas: [...c.zonas, { id, nombre: '', domicilio: '', sucursal: '', plazo: '' }] }));
        requestAnimationFrame(() => document.getElementById(`zona-${id}`)?.focus());
    };
    const quitarZona = (id) => setConfig((c) => ({ ...c, zonas: c.zonas.filter((z) => z.id !== id) }));

    // Locales
    const abrirLocal = (l) => {
        setLocal(l ?? localVacio);
        setAbierto(true);
    };
    const guardarLocal = () => {
        if (!local.nombre.trim() || !local.direccion.trim()) return;
        setConfig((c) => ({
            ...c,
            locales: local.id
                ? c.locales.map((l) => (l.id === local.id ? local : l))
                : [...c.locales, { ...local, id: `local-${Date.now()}` }],
        }));
        setAviso(local.id ? `Guardamos el local ${local.nombre}.` : `Agregamos el local ${local.nombre}.`);
        setAbierto(false);
    };

    const guardar = () => {
        const encontrados = validar(config);
        setErrores(encontrados);
        const primero = Object.keys(encontrados)[0];
        if (primero) {
            cambiarSeccion(pestaniaDe[primero]);
            setAviso('');
            return;
        }
        setConfig((c) => ({ ...c, zonas: c.zonas.filter((z) => z.nombre.trim()) }));
        setAviso('Guardamos la configuración.');
    };

    return (
        <div className="configuracion-admin">
            <EncabezadoPagina seccion="Tienda" titulo="Configuración">
                <button type="button" className="btn" onClick={guardar}>Guardar cambios</button>
            </EncabezadoPagina>

            <Pestanias opciones={pestanias} valor={seccion} onCambiar={cambiarSeccion} etiqueta="Secciones de la configuración" className="chips-admin" desplazable />

            {seccion === 'envios' && (
                <div className="configuracion-admin__bloques">
                    <SeccionAdmin titulo="Envíos">
                        <div className="configuracion-admin__par">
                            <Campo etiqueta="Envío gratis desde" tipo="number" min={0} prefijo="$" value={config.envioGratisDesde} onChange={(e) => cambiar('envioGratisDesde', e.target.value)} error={errores.envioGratisDesde} />
                            <Campo etiqueta="Stock mínimo para alerta" tipo="number" min={0} value={config.stockMinimo} onChange={(e) => cambiar('stockMinimo', e.target.value)} error={errores.stockMinimo} ayuda="Con esta cantidad o menos, la variante se marca como stock bajo." />
                        </div>

                        {/* Si no entra, cada zona es una tarjeta (data-etiqueta = título de cada dato) */}
                        <div ref={refZonas} className={`tabla-admin configuracion-admin__zonas ${zonasAngosta ? 'tabla-admin--tarjetas' : ''}`}>
                            <table>
                                <caption className="visually-hidden">Costos de envío por zona</caption>
                                <thead>
                                    <tr>
                                        <th scope="col">Zona</th>
                                        <th scope="col">A domicilio</th>
                                        <th scope="col">Sucursal</th>
                                        <th scope="col">Plazo</th>
                                        <th scope="col"><span className="visually-hidden">Quitar</span></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {config.zonas.map((z) => (
                                        <tr key={z.id}>
                                            <td data-etiqueta="Zona"><input id={`zona-${z.id}`} className="celda-input" value={z.nombre} onChange={(e) => cambiarZona(z.id, 'nombre', e.target.value)} aria-label="Nombre de la zona" placeholder="Nueva zona" /></td>
                                            <td data-etiqueta="A domicilio">
                                                <span className="celda-input__con-signo">$
                                                    <input className="celda-input" type="number" min={0} value={z.domicilio} onChange={(e) => cambiarZona(z.id, 'domicilio', e.target.value)} aria-label={`Envío a domicilio a ${z.nombre || 'la zona'}`} />
                                                </span>
                                            </td>
                                            <td data-etiqueta="Sucursal">
                                                <span className="celda-input__con-signo">$
                                                    <input className="celda-input" type="number" min={0} value={z.sucursal} onChange={(e) => cambiarZona(z.id, 'sucursal', e.target.value)} aria-label={`Envío a sucursal en ${z.nombre || 'la zona'}`} />
                                                </span>
                                            </td>
                                            <td data-etiqueta="Plazo"><input className="celda-input" value={z.plazo} onChange={(e) => cambiarZona(z.id, 'plazo', e.target.value)} aria-label={`Plazo de entrega a ${z.nombre || 'la zona'}`} placeholder="3 a 5 días" /></td>
                                            <td className="tabla-admin__celda--der" data-etiqueta="">
                                                <button type="button" className="icono icono--chico icono--peligro" onClick={() => quitarZona(z.id)} aria-label={`Quitar zona ${z.nombre}`}>
                                                    <Icono nombre="papelera" tamanio={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <button type="button" className="btn btn--contorno btn--chico configuracion-admin__agregar" onClick={agregarZona}>
                            <Icono nombre="mas" tamanio={14} /> Agregar zona
                        </button>
                    </SeccionAdmin>

                    <SeccionAdmin
                        titulo="Locales para retiro"
                        extra={<button type="button" className="btn btn--contorno btn--chico" onClick={() => abrirLocal(null)}><Icono nombre="mas" tamanio={14} /> Agregar local</button>}
                    >
                        <ul className="locales-admin">
                            {config.locales.map((l) => <li key={l.id}><ItemLocal local={l} onEditar={() => abrirLocal(l)} /></li>)}
                        </ul>
                    </SeccionAdmin>
                </div>
            )}

            {seccion === 'pagos' && (
                <div className="configuracion-admin__bloques">
                    <SeccionAdmin titulo="Medios de pago">
                        <ul className="configuracion-admin__interruptores">
                            {mediosPago.map((m) => (
                                <li key={m.clave}>
                                    <Interruptor activo={config.pagos[m.clave]} onCambiar={(v) => cambiarEn('pagos', m.clave, v)} etiqueta={m.texto} />
                                </li>
                            ))}
                        </ul>
                    </SeccionAdmin>
                    {config.pagos.transferencia && (
                        <SeccionAdmin titulo="Datos para transferencia">
                            <div className="configuracion-admin__par">
                                <Campo etiqueta="CBU" inputMode="numeric" value={config.pagos.cbu} onChange={(e) => cambiarEn('pagos', 'cbu', e.target.value.replace(/\D/g, '').slice(0, 22))} error={errores.cbu} />
                                <Campo etiqueta="Alias" value={config.pagos.alias} onChange={(e) => cambiarEn('pagos', 'alias', e.target.value.toUpperCase())} />
                                <Campo etiqueta="Titular" value={config.pagos.titular} onChange={(e) => cambiarEn('pagos', 'titular', e.target.value)} />
                                <Campo
                                    etiqueta="Reserva del pedido (horas)"
                                    tipo="number"
                                    min={1}
                                    value={config.pagos.reservaHoras}
                                    onChange={(e) => cambiarEn('pagos', 'reservaHoras', e.target.value)}
                                    ayuda="Si no llega la transferencia en este tiempo, el pedido se cancela solo."
                                />
                            </div>
                        </SeccionAdmin>
                    )}
                </div>
            )}

            {seccion === 'tienda' && (
                <SeccionAdmin titulo="Datos de la tienda">
                    <div className="configuracion-admin__par">
                        <Campo etiqueta="Nombre" value={config.tienda.nombre} onChange={(e) => cambiarEn('tienda', 'nombre', e.target.value)} error={errores.nombre} />
                        <Campo etiqueta="Razón social" value={config.tienda.razonSocial} onChange={(e) => cambiarEn('tienda', 'razonSocial', e.target.value)} />
                        <Campo etiqueta="CUIT" value={config.tienda.cuit} onChange={(e) => cambiarEn('tienda', 'cuit', e.target.value)} />
                        <Campo etiqueta="Domicilio legal" value={config.tienda.domicilio} onChange={(e) => cambiarEn('tienda', 'domicilio', e.target.value)} />
                        <Campo etiqueta="Email de contacto" tipo="email" value={config.tienda.email} onChange={(e) => cambiarEn('tienda', 'email', e.target.value)} error={errores.email} />
                        <Campo etiqueta="Teléfono" tipo="tel" value={config.tienda.telefono} onChange={(e) => cambiarEn('tienda', 'telefono', e.target.value)} />
                        <Campo etiqueta="WhatsApp" tipo="tel" value={config.tienda.whatsapp} onChange={(e) => cambiarEn('tienda', 'whatsapp', e.target.value)} />
                        <Campo etiqueta="Instagram" value={config.tienda.instagram} onChange={(e) => cambiarEn('tienda', 'instagram', e.target.value)} />
                    </div>
                </SeccionAdmin>
            )}

            {seccion === 'emails' && (
                <div className="configuracion-admin__bloques">
                    <SeccionAdmin titulo="Remitente">
                        <Campo etiqueta="Los emails salen de" value={config.emails.remitente} onChange={(e) => cambiarEn('emails', 'remitente', e.target.value)} />
                    </SeccionAdmin>
                    <SeccionAdmin titulo="Avisos a la clienta">
                        <ul className="configuracion-admin__interruptores">
                            {avisosEmail.map((a) => (
                                <li key={a.clave}>
                                    <Interruptor
                                        activo={config.emails.avisos[a.clave]}
                                        onCambiar={(v) => cambiarEn('emails', 'avisos', { ...config.emails.avisos, [a.clave]: v })}
                                        etiqueta={a.texto}
                                    />
                                    <p>{a.detalle}</p>
                                </li>
                            ))}
                        </ul>
                    </SeccionAdmin>
                </div>
            )}

            <ModalAdmin
                abierto={abierto}
                onCerrar={() => setAbierto(false)}
                titulo={local.id ? `Editar · ${local.nombre}` : 'Nuevo local'}
                onEnviar={guardarLocal}
                acciones={(
                    <>
                        <button type="button" className="btn btn--contorno btn--chico" onClick={() => setAbierto(false)}>Cancelar</button>
                        <button type="submit" className="btn btn--chico" disabled={!local.nombre.trim() || !local.direccion.trim()}>Guardar</button>
                    </>
                )}
            >
                <Campo etiqueta="Nombre" value={local.nombre} onChange={(e) => setLocal((l) => ({ ...l, nombre: e.target.value }))} placeholder="Centro" />
                <Campo etiqueta="Dirección" value={local.direccion} onChange={(e) => setLocal((l) => ({ ...l, direccion: e.target.value }))} placeholder="25 de Mayo 450" />
                <Campo etiqueta="Horario" value={local.horario} onChange={(e) => setLocal((l) => ({ ...l, horario: e.target.value }))} />
                <Interruptor activo={local.activo} onCambiar={(activo) => setLocal((l) => ({ ...l, activo }))} etiqueta="Se puede elegir para retirar" />
            </ModalAdmin>

            <Notificacion visible={Boolean(aviso)} onCerrar={() => setAviso('')}>{aviso}</Notificacion>
        </div>
    );
}
