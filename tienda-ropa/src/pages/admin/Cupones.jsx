import { useState } from 'react';
import Icono from '../../components/ui/Icono';
import Campo from '../../components/ui/Campo';
import Pestanias from '../../components/ui/Pestanias';
import Notificacion from '../../components/ui/Notificacion';
import EstadoVacio from '../../components/ui/EstadoVacio';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import TarjetaCupon from '../../components/admin/TarjetaCupon';
import ModalAdmin from '../../components/admin/ModalAdmin';
import { cuponesAdmin, estadoCupon, hoyIso } from '../../datos/admin';

const tipos = [
    { valor: 'porcentaje', texto: 'Porcentaje (%)' },
    { valor: 'monto', texto: 'Monto fijo ($)' },
    { valor: 'envio', texto: 'Envío gratis' },
];

const filtros = [
    { valor: 'todos', texto: 'Todos' },
    { valor: 'Activo', texto: 'Activos' },
    { valor: 'Programado', texto: 'Programados' },
    { valor: 'Vencido', texto: 'Vencidos' },
    { valor: 'Inactivo', texto: 'Inactivos' },
];

const vacio = { codigo: '', tipo: 'porcentaje', valor: '', descripcion: '', minimo: '', desde: '2026-12-12', hasta: '2026-12-31', limite: '' };

function validar(d, otros) {
    const e = {};
    if (!/^[A-Z0-9]{3,20}$/.test(d.codigo)) e.codigo = 'Entre 3 y 20 letras o números, sin espacios.';
    else if (otros.some((c) => c.codigo === d.codigo)) e.codigo = 'Ya hay un cupón con ese código.';
    if (d.tipo !== 'envio' && !(Number(d.valor) > 0)) e.valor = 'Ingresá cuánto descuenta.';
    if (d.tipo === 'porcentaje' && Number(d.valor) > 90) e.valor = 'Hasta 90%.';
    if (!d.desde || !d.hasta) e.hasta = 'Elegí las dos fechas.';
    else if (d.hasta < d.desde) e.hasta = 'Tiene que ser después del inicio.';
    if (d.limite && !(Number(d.limite) > 0)) e.limite = 'Dejalo vacío para que no tenga límite.';
    return e;
}

// /admin/cupones
export default function Cupones() {
    const hoy = hoyIso();
    const [cupones, setCupones] = useState(cuponesAdmin);
    const [filtro, setFiltro] = useState('todos');
    const [abierto, setAbierto] = useState(false);
    const [editando, setEditando] = useState({}); // {} nuevo · el cupón que se edita
    const [datos, setDatos] = useState(vacio);
    const [errores, setErrores] = useState({});
    const [aviso, setAviso] = useState('');

    const visibles = cupones.filter((c) => filtro === 'todos' || estadoCupon(c, hoy) === filtro);

    const abrir = (cupon) => {
        setEditando(cupon ?? {});
        setAbierto(true);
        setDatos(cupon
            ? { ...cupon, valor: String(cupon.valor || ''), minimo: cupon.minimo ? String(cupon.minimo) : '', limite: cupon.limite ? String(cupon.limite) : '' }
            : vacio);
        setErrores({});
    };

    const cambiar = (campo, valor) => {
        setDatos((d) => ({ ...d, [campo]: valor }));
        setErrores((e) => ({ ...e, [campo]: undefined }));
    };

    const guardar = () => {
        const otros = cupones.filter((c) => c.id !== editando.id);
        const encontrados = validar(datos, otros);
        setErrores(encontrados);
        if (Object.keys(encontrados).length) return;
        const cupon = {
            ...editando,
            ...datos,
            id: editando.id ?? datos.codigo,
            valor: datos.tipo === 'envio' ? 0 : Number(datos.valor),
            minimo: Number(datos.minimo) || 0,
            limite: Number(datos.limite) || null,
            usos: editando.usos ?? 0,
            activo: editando.activo ?? true,
        };
        setCupones((lista) => (editando.id ? lista.map((c) => (c.id === editando.id ? cupon : c)) : [cupon, ...lista]));
        setAviso(editando.id ? `Guardamos ${cupon.codigo}.` : `Creamos el cupón ${cupon.codigo}.`);
        setAbierto(false);
    };

    const activar = (cupon, activo) => {
        setCupones((lista) => lista.map((c) => (c.id === cupon.id ? { ...c, activo } : c)));
        setAviso(activo ? `${cupon.codigo} se puede usar de nuevo.` : `${cupon.codigo} ya no se puede usar.`);
    };

    const eliminar = () => {
        setCupones((lista) => lista.filter((c) => c.id !== editando.id));
        setAviso(`Eliminamos ${editando.codigo}.`);
        setAbierto(false);
    };

    return (
        <div className="cupones-admin">
            <EncabezadoPagina seccion="Promociones" titulo="Cupones">
                <button type="button" className="btn" onClick={() => abrir(null)}>
                    <Icono nombre="mas" tamanio={16} /> Nuevo cupón
                </button>
            </EncabezadoPagina>

            <Pestanias opciones={filtros} valor={filtro} onCambiar={setFiltro} etiqueta="Filtrar cupones" className="chips-admin" />

            {visibles.length ? (
                <div className="grilla-cupones">
                    {visibles.map((c) => (
                        <TarjetaCupon key={c.id} cupon={c} estado={estadoCupon(c, hoy)} onEditar={() => abrir(c)} onActivar={(a) => activar(c, a)} />
                    ))}
                </div>
            ) : (
                <EstadoVacio titulo="No hay cupones acá" texto="Probá con otro filtro o creá uno nuevo." />
            )}

            <ModalAdmin
                abierto={abierto}
                onCerrar={() => setAbierto(false)}
                titulo={editando.id ? `Editar ${editando.codigo}` : 'Nuevo cupón'}
                onEnviar={guardar}
                ancho="lg"
                acciones={(
                    <>
                        {editando.id && editando.usos === 0 && (
                            <button type="button" className="btn btn--contorno btn--chico modal-admin__izquierda" onClick={eliminar}>Eliminar</button>
                        )}
                        <button type="button" className="btn btn--contorno btn--chico" onClick={() => setAbierto(false)}>Cancelar</button>
                        <button type="submit" className="btn btn--chico">{editando.id ? 'Guardar' : 'Crear cupón'}</button>
                    </>
                )}
            >
                <div className="form-cupon">
                    <Campo
                        etiqueta="Código"
                        value={datos.codigo}
                        onChange={(e) => cambiar('codigo', e.target.value.toUpperCase().replace(/\s/g, ''))}
                        error={errores.codigo}
                        ayuda="Lo escribe la clienta en el checkout."
                        autoFocus
                    />
                    <Campo etiqueta="Descripción" value={datos.descripcion} onChange={(e) => cambiar('descripcion', e.target.value)} placeholder="Primera compra" />
                    <Campo etiqueta="Tipo" tipo="select" opciones={tipos} value={datos.tipo} onChange={(e) => cambiar('tipo', e.target.value)} />
                    {datos.tipo !== 'envio' ? (
                        <Campo
                            etiqueta={datos.tipo === 'porcentaje' ? 'Descuento (%)' : 'Descuento ($)'}
                            tipo="number"
                            min={1}
                            inputMode="numeric"
                            value={datos.valor}
                            onChange={(e) => cambiar('valor', e.target.value)}
                            error={errores.valor}
                        />
                    ) : <div aria-hidden="true" />}
                    <Campo etiqueta="Compra mínima ($)" tipo="number" min={0} inputMode="numeric" placeholder="Sin mínimo" value={datos.minimo} onChange={(e) => cambiar('minimo', e.target.value)} />
                    <Campo etiqueta="Límite de usos" tipo="number" min={1} inputMode="numeric" placeholder="Sin límite" value={datos.limite} onChange={(e) => cambiar('limite', e.target.value)} error={errores.limite} />
                    <Campo etiqueta="Desde" tipo="date" value={datos.desde} onChange={(e) => cambiar('desde', e.target.value)} />
                    <Campo etiqueta="Hasta" tipo="date" value={datos.hasta} onChange={(e) => cambiar('hasta', e.target.value)} error={errores.hasta} />
                </div>
            </ModalAdmin>

            <Notificacion visible={Boolean(aviso)} onCerrar={() => setAviso('')}>{aviso}</Notificacion>
        </div>
    );
}
