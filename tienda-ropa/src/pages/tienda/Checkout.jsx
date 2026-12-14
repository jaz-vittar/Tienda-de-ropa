import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import Campo from '../../components/ui/Campo';
import Casilla from '../../components/ui/Casilla';
import EstadoVacio from '../../components/ui/EstadoVacio';
import EstadoBadge from '../../components/ui/EstadoBadge';
import PasosCheckout from '../../components/tienda/PasosCheckout';
import ResumenPedido from '../../components/tienda/ResumenPedido';
import AvisoCuenta from '../../components/tienda/AvisoCuenta';
import OpcionCheckout from '../../components/tienda/OpcionCheckout';
import Aviso from '../../components/ui/Aviso';
import { catalogo, compra } from '../../api';
import { useBolsa } from '../../hooks/useBolsa';
import { useSesion } from '../../hooks/useSesion';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/paginas/checkout.css';

// ── Opciones (los mismos costos que usa el back para calcular el total: backend/src/utils/constantes.js) ──

const envioGratisDesde = 250000;

const opcionesEntrega = [
    { valor: 'domicilio', titulo: 'Envío a domicilio', detalle: 'Llega en 3 a 5 días hábiles', costo: 6000, resumen: 'A domicilio' },
    { valor: 'sucursal', titulo: 'Retiro en sucursal del correo', detalle: 'Llega en 3 a 5 días hábiles · retirás con DNI', costo: 3500, resumen: 'Sucursal del correo' },
    { valor: 'local', titulo: 'Retiro en local Hibia', detalle: 'Listo en 48 h', costo: 0, resumen: 'Retiro en local' },
];

const locales = [
    { valor: 'centro', texto: 'Centro · 25 de Mayo 450' },
    { valor: 'yerba-buena', texto: 'Yerba Buena · Av. Aconquija 1850' },
    { valor: 'barrio-norte', texto: 'Barrio Norte · Santiago del Estero 920' },
];

const provincias = ['Buenos Aires', 'CABA', 'Catamarca', 'Chaco', 'Chubut', 'Córdoba', 'Corrientes', 'Entre Ríos', 'Formosa',
    'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza', 'Misiones', 'Neuquén', 'Río Negro', 'Salta', 'San Juan', 'San Luis',
    'Santa Cruz', 'Santa Fe', 'Santiago del Estero', 'Tierra del Fuego', 'Tucumán'];

const mediosPago = [
    { valor: 'tarjeta', titulo: 'Tarjeta de crédito o débito', detalle: '3 y 6 cuotas sin interés · te llevamos a la pasarela de pago' },
    { valor: 'billetera', titulo: 'Dinero en cuenta de billetera virtual', detalle: 'Pagás desde la app, sin cargar la tarjeta' },
    { valor: 'transferencia', titulo: 'Transferencia bancaria', detalle: 'Te mostramos los datos al confirmar · reservamos el stock 48 h' },
];

const datosTransferencia = { banco: 'Banco Galicia', titular: 'Hibia S.R.L.', cbu: '0070999030004123456789', alias: 'HIBIA.TIENDA.ROPA' };

// La API guarda la entrega como domicilio | sucursal | retiro (el retiro en local)
const tipoEnvioApi = { domicilio: 'domicilio', sucursal: 'sucursal', local: 'retiro' };

// Arma lo que recibe POST /pedidos (docs/contrato-api.md). Los precios no van: los pone el back.
// Si un ítem de la bolsa todavía no trae productoId, lo buscamos por slug.
async function armarPedido({ items, datos, entrega, pago, cupon }) {
    const conId = await Promise.all(items.map(async (item) => ({
        productoId: item.productoId ?? (await catalogo.producto(item.slug)).id,
        color: item.color,
        talle: item.talle,
        cantidad: item.cantidad,
    })));

    const tipo = tipoEnvioApi[entrega.tipo];
    const envio = tipo === 'retiro'
        ? { tipo, local: locales.find((l) => l.valor === entrega.local)?.texto }
        : {
            tipo,
            direccion: {
                calle: [`${entrega.calle} ${entrega.numero}`.trim(), entrega.piso].filter(Boolean).join(', '),
                ciudad: entrega.ciudad,
                provincia: entrega.provincia,
                cp: entrega.cp,
            },
        };

    return {
        items: conId,
        envio,
        pago: { metodo: pago.medio },
        cupon: cupon?.codigo ?? null,
        contacto: { nombre: `${datos.nombre} ${datos.apellido}`.trim(), email: datos.email.trim(), telefono: datos.telefono, dni: datos.dni },
    };
}

// ── Validaciones (devuelven { campo: 'mensaje' }) ────────────────

function validarDatos(d) {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(d.email)) e.email = 'Ingresá un email válido.';
    if (!d.nombre.trim()) e.nombre = 'Completá tu nombre.';
    if (!d.apellido.trim()) e.apellido = 'Completá tu apellido.';
    if (d.telefono.replace(/\D/g, '').length < 8) e.telefono = 'Ingresá un teléfono con código de área.';
    if (!/^\d{7,8}$/.test(d.dni)) e.dni = 'El DNI tiene 7 u 8 números.';
    return e;
}

function validarEntrega(d) {
    const e = {};
    if (d.tipo === 'local') return e;
    if (!d.calle.trim()) e.calle = 'Completá la calle.';
    if (!d.numero.trim()) e.numero = 'Completá el número.';
    if (!d.ciudad.trim()) e.ciudad = 'Completá la ciudad.';
    if (!/^\d{4}$/.test(d.cp)) e.cp = '4 números.';
    return e;
}

// ─────────────────────────────────────────────────────────────────

// /checkout: Datos → Entrega → Pago → Confirmación
export default function Checkout() {
    const navigate = useNavigate();
    const { items, subtotal, descuento, cupon, vaciar } = useBolsa();
    const { usuario, actualizarUsuario } = useSesion();

    const [paso, setPaso] = useState(0);
    const [errores, setErrores] = useState({});
    // Si ingresó, completamos sus datos
    const [datos, setDatos] = useState(() => {
        const [nombre = '', ...apellido] = (usuario?.nombre ?? '').split(' ');
        // El DNI lo guarda Mis datos en este navegador (la API todavía no lo tiene)
        const dni = usuario?.dni ?? '';
        return { email: usuario?.email ?? '', nombre, apellido: apellido.join(' '), telefono: usuario?.telefono ?? '', dni, novedades: true };
    });
    // Al abrir la página la sesión se pone al día con la API (puede llegar el DNI un momento después):
    // si el campo sigue vacío, lo completamos
    const [dniSesion, setDniSesion] = useState(usuario?.dni);
    if (usuario?.dni !== dniSesion) {
        setDniSesion(usuario?.dni);
        if (usuario?.dni && !datos.dni) setDatos((d) => ({ ...d, dni: usuario?.dni }));
    }
    const [entrega, setEntrega] = useState({
        tipo: 'domicilio', calle: '', numero: '', piso: '', ciudad: '', provincia: 'Tucumán', cp: '', indicaciones: '', local: 'centro',
    });
    const [pago, setPago] = useState({ medio: 'tarjeta', cuotas: '1', terminos: false });
    // Al confirmar se guarda una copia del pedido (la bolsa se vacía)
    const [pedido, setPedido] = useState(null);
    const [enviando, setEnviando] = useState(false);   // mientras la API crea el pedido
    const [errorPedido, setErrorPedido] = useState('');

    const irAPaso = (n) => {
        setErrores({});
        setPaso(n);
        window.scrollTo(0, 0);
    };

    // Un solo manejador para todos los campos: usa el name del input
    const cambiar = (setter) => (e) => {
        const { name, value, type, checked } = e.target;
        setter((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
        setErrores((prev) => ({ ...prev, [name]: undefined }));
    };

    // Costo de envío: domicilio y sucursal son gratis desde $ 250.000 (con el descuento ya restado)
    const gratis = subtotal - descuento >= envioGratisDesde;
    const costoDe = (opcion) => (gratis ? 0 : opcion.costo);
    const opcionElegida = opcionesEntrega.find((o) => o.valor === entrega.tipo);
    const costoEnvio = costoDe(opcionElegida);
    const total = subtotal - descuento + costoEnvio;

    const continuar = () => {
        const validar = paso === 0 ? validarDatos(datos) : validarEntrega(entrega);
        if (Object.keys(validar).length) {
            setErrores(validar);
            return;
        }
        irAPaso(paso + 1);
    };

    // Crea el pedido en la API (POST /pedidos). El back valida el stock, recalcula todo y descuenta las unidades.
    const confirmar = async (e) => {
        e.preventDefault();
        if (!pago.terminos) {
            setErrores({ terminos: 'Para seguir, aceptá los términos y condiciones.' });
            return;
        }
        setErrorPedido('');
        setEnviando(true);
        try {
            const { pedido: creado } = await compra.crearPedido(await armarPedido({ items, datos, entrega, pago, cupon }));
            const local = locales.find((l) => l.valor === entrega.local);
            setPedido({
                numero: creado.numero,
                items,
                subtotal: creado.subtotal, descuento: creado.descuento, cupon: creado.cupon, envio: creado.envio.costo, total: creado.total,
                entrega: entrega.tipo === 'local' ? `Retiro en ${local.texto.split(' · ')[0]}` : opcionElegida.resumen,
                tipoEntrega: entrega.tipo,
                medio: pago.medio,
                email: datos.email,
            });
            // Si compró con su cuenta, el back guarda el DNI en la cuenta: lo pasamos también a la sesión
            if (usuario) actualizarUsuario({ dni: datos.dni });
            vaciar();
            irAPaso(3);
        } catch (error) {
            // 409 sin stock · 404 producto que ya no está o cupón vencido · 400 algún dato mal
            setErrorPedido(error.codigo === 'DATOS_INVALIDOS'
                ? `Revisá tus datos: ${Object.values(error.campos)[0] ?? error.mensaje}`
                : error.mensaje ?? 'No pudimos crear el pedido. Probá de nuevo.');
        } finally {
            setEnviando(false);
        }
    };

    // Bolsa vacía (y todavía no se confirmó nada)
    if (!pedido && items.length === 0) {
        return (
            <div className="checkout contenedor">
                <EstadoVacio icono="bolsa" titulo="Tu bolsa está vacía" texto="Sumá alguna prenda para poder finalizar la compra.">
                    <Link to="/novedades" className="btn">Ver novedades</Link>
                </EstadoVacio>
            </div>
        );
    }

    const titulos = ['Tus datos', 'Entrega', 'Pago'];
    const botones = (textoSeguir, tipo = 'button') => (
        <div className="checkout__botones">
            <button type={tipo} className="btn" onClick={tipo === 'button' ? continuar : undefined} disabled={enviando}>
                {enviando ? 'Procesando...' : textoSeguir}
                {!enviando && <Icono nombre="flechaDer" tamanio={14} />}
            </button>
            {paso === 0
                ? <Link to="/bolsa" className="btn btn--contorno">Volver a la bolsa</Link>
                : <button type="button" className="btn btn--contorno" onClick={() => irAPaso(paso - 1)}>Volver</button>}
        </div>
    );

    return (
        <div className="checkout contenedor">
            <PasosCheckout actual={paso} />

            <div className="checkout__grilla">
                <div className="checkout__contenido">
                    {paso < 3 && <h1 className="checkout__titulo">{titulos[paso]}</h1>}

                    {/* ── 1. Datos ── */}
                    {paso === 0 && (
                        <form className="checkout__form" noValidate onSubmit={(e) => { e.preventDefault(); continuar(); }}>
                            {/* Si ya ingresó no hace falta invitarla a iniciar sesión */}
                            {!usuario && <AvisoCuenta onIniciarSesion={() => navigate('/login', { state: { desde: '/checkout' } })} />}
                            <Campo etiqueta="Email" tipo="email" name="email" autoComplete="email" value={datos.email} onChange={cambiar(setDatos)} error={errores.email} ayuda="Te mandamos la confirmación y el seguimiento acá." />
                            <div className="checkout__fila checkout__fila--2">
                                <Campo etiqueta="Nombre" name="nombre" autoComplete="given-name" value={datos.nombre} onChange={cambiar(setDatos)} error={errores.nombre} />
                                <Campo etiqueta="Apellido" name="apellido" autoComplete="family-name" value={datos.apellido} onChange={cambiar(setDatos)} error={errores.apellido} />
                            </div>
                            <div className="checkout__fila checkout__fila--2">
                                <Campo etiqueta="Teléfono" tipo="tel" name="telefono" autoComplete="tel" placeholder="11 2345 6789" value={datos.telefono} onChange={cambiar(setDatos)} error={errores.telefono} />
                                <Campo etiqueta="DNI" name="dni" inputMode="numeric" maxLength={8} value={datos.dni} onChange={cambiar(setDatos)} error={errores.dni} />
                            </div>
                            <Casilla etiqueta="Quiero recibir novedades y descuentos" name="novedades" checked={datos.novedades} onChange={cambiar(setDatos)} />
                            {botones('Continuar a la entrega', 'submit')}
                        </form>
                    )}

                    {/* ── 2. Entrega ── */}
                    {paso === 1 && (
                        <form className="checkout__form" noValidate onSubmit={(e) => { e.preventDefault(); continuar(); }}>
                            <div className="checkout__opciones" role="radiogroup" aria-label="Forma de entrega">
                                {opcionesEntrega.map((opcion) => (
                                    <OpcionCheckout
                                        key={opcion.valor}
                                        name="tipo"
                                        valor={opcion.valor}
                                        elegida={entrega.tipo === opcion.valor}
                                        onElegir={(tipo) => { setEntrega((prev) => ({ ...prev, tipo })); setErrores({}); }}
                                        titulo={opcion.titulo}
                                        detalle={opcion.detalle}
                                        precio={costoDe(opcion) === 0 ? 'Gratis' : formatoPrecio(opcion.costo)}
                                    />
                                ))}
                            </div>

                            {entrega.tipo === 'local' ? (
                                <>
                                    <Campo etiqueta="Elegí el local" tipo="select" name="local" opciones={locales} value={entrega.local} onChange={cambiar(setEntrega)} />
                                    <p className="checkout__nota">Solo aparecen los locales que tienen todas tus prendas.</p>
                                </>
                            ) : (
                                <>
                                    {entrega.tipo === 'sucursal' && (
                                        <p className="checkout__nota">Con tu dirección buscamos la sucursal del correo más cercana.</p>
                                    )}
                                    <div className="checkout__fila checkout__fila--direccion">
                                        <Campo etiqueta="Calle" name="calle" autoComplete="address-line1" value={entrega.calle} onChange={cambiar(setEntrega)} error={errores.calle} />
                                        <Campo etiqueta="Número" name="numero" inputMode="numeric" value={entrega.numero} onChange={cambiar(setEntrega)} error={errores.numero} />
                                        <Campo etiqueta="Piso / Depto" name="piso" value={entrega.piso} onChange={cambiar(setEntrega)} />
                                    </div>
                                    <div className="checkout__fila checkout__fila--ciudad">
                                        <Campo etiqueta="Ciudad" name="ciudad" autoComplete="address-level2" value={entrega.ciudad} onChange={cambiar(setEntrega)} error={errores.ciudad} />
                                        <Campo etiqueta="Provincia" tipo="select" name="provincia" opciones={provincias} value={entrega.provincia} onChange={cambiar(setEntrega)} />
                                        <Campo etiqueta="Código postal" name="cp" inputMode="numeric" maxLength={4} autoComplete="postal-code" value={entrega.cp} onChange={cambiar(setEntrega)} error={errores.cp} />
                                    </div>
                                    {entrega.tipo === 'domicilio' && (
                                        <Campo etiqueta="Indicaciones para el repartidor (opcional)" name="indicaciones" placeholder="Timbre, horario, referencia" value={entrega.indicaciones} onChange={cambiar(setEntrega)} />
                                    )}
                                </>
                            )}
                            {botones('Continuar al pago', 'submit')}
                        </form>
                    )}

                    {/* ── 3. Pago ── */}
                    {paso === 2 && (
                        <form className="checkout__form" noValidate onSubmit={confirmar}>
                            <div className="checkout__opciones" role="radiogroup" aria-label="Medio de pago">
                                {mediosPago.map((medio) => (
                                    <OpcionCheckout
                                        key={medio.valor}
                                        name="medio"
                                        valor={medio.valor}
                                        elegida={pago.medio === medio.valor}
                                        onElegir={(valor) => setPago((prev) => ({ ...prev, medio: valor }))}
                                        titulo={medio.titulo}
                                        detalle={medio.detalle}
                                    />
                                ))}
                            </div>

                            {pago.medio === 'tarjeta' && (
                                <Campo
                                    etiqueta="Cuotas"
                                    tipo="select"
                                    name="cuotas"
                                    value={pago.cuotas}
                                    onChange={cambiar(setPago)}
                                    opciones={[
                                        { valor: '1', texto: `1 pago de ${formatoPrecio(total)}` },
                                        { valor: '3', texto: `3 cuotas sin interés de ${formatoPrecio(total / 3)}` },
                                        { valor: '6', texto: `6 cuotas sin interés de ${formatoPrecio(total / 6)}` },
                                    ]}
                                />
                            )}

                            <div className="checkout__terminos">
                                <Casilla
                                    name="terminos"
                                    checked={pago.terminos}
                                    onChange={cambiar(setPago)}
                                    etiqueta={<>Acepto los <Link to="/legales/terminos" className="checkout__link" target="_blank">términos y condiciones</Link></>}
                                />
                                {errores.terminos && <p className="campo__error" role="alert">{errores.terminos}</p>}
                            </div>
                            {errorPedido && <Aviso tipo="error" onCerrar={() => setErrorPedido('')}>{errorPedido}</Aviso>}
                            {botones(pago.medio === 'transferencia' ? 'Confirmar pedido' : 'Confirmar y pagar', 'submit')}
                        </form>
                    )}

                    {/* ── 4. Confirmación ── */}
                    {paso === 3 && pedido && <Confirmacion pedido={pedido} />}
                </div>

                <div className="checkout__resumen">
                    <ResumenPedido
                        items={pedido?.items ?? items}
                        descuento={pedido?.descuento ?? descuento}
                        cupon={pedido?.cupon ?? cupon?.codigo}
                        envio={pedido ? pedido.envio : (paso >= 1 ? costoEnvio : 'A calcular')}
                    />
                </div>
            </div>
        </div>
    );
}

function Confirmacion({ pedido }) {
    const transferencia = pedido.medio === 'transferencia';
    const local = pedido.tipoEntrega === 'local';

    let texto = 'Recibimos tu pago y ya estamos preparando tu pedido. Guardá el número para cualquier consulta.';
    if (local) texto = 'Recibimos tu pago. Lo vas a poder retirar en 48 h con el número de pedido.';
    if (transferencia) texto = `Reservamos tus prendas por 48 h. Cuando transfieras, mandanos el comprobante a pagos@hibia.com.ar y preparamos el pedido.`;

    return (
        <section className="confirmacion" aria-labelledby="titulo-confirmacion">
            <span className="confirmacion__check" aria-hidden="true">
                <Icono nombre="check" tamanio={28} grosor={2} />
            </span>
            <EstadoBadge estado={`Pedido ${pedido.numero}`} tono="crema" className="confirmacion__numero" />
            <h1 id="titulo-confirmacion" className="confirmacion__titulo">
                ¡Gracias <span className="cursiva">por tu compra!</span>
            </h1>
            <p className="confirmacion__texto">{texto}</p>

            {transferencia && (
                <dl className="confirmacion__transferencia">
                    <div><dt className="etiqueta">Monto</dt><dd>{formatoPrecio(pedido.total)}</dd></div>
                    <div><dt className="etiqueta">Alias</dt><dd>{datosTransferencia.alias}</dd></div>
                    <div><dt className="etiqueta">CBU</dt><dd>{datosTransferencia.cbu}</dd></div>
                    <div><dt className="etiqueta">Titular</dt><dd>{datosTransferencia.titular} · {datosTransferencia.banco}</dd></div>
                </dl>
            )}

            <dl className="confirmacion__datos">
                <div><dt className="etiqueta">Estado</dt><dd>{transferencia ? 'Pendiente de pago' : 'Pagado'}</dd></div>
                <div><dt className="etiqueta">Entrega</dt><dd>{pedido.entrega}</dd></div>
                <div><dt className="etiqueta">Total</dt><dd>{formatoPrecio(pedido.total)}</dd></div>
            </dl>

            <div className="checkout__botones">
                <Link to="/cuenta/pedidos" className="btn">Ver mis pedidos</Link>
                <Link to="/" className="btn btn--contorno">Volver a la tienda</Link>
            </div>
        </section>
    );
}
