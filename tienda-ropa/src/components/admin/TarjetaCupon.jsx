import Icono from '../ui/Icono';
import EstadoBadge from '../ui/EstadoBadge';
import { diaMes, valorCupon } from '../../datos/admin';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/admin/clientes-cupones-devoluciones.css';

// Tarjeta de un cupón: código, valor, condiciones, usos y botones.
// cupon: { codigo, tipo: 'porcentaje' | 'monto' | 'envio', valor, descripcion, minimo, desde, hasta, usos, limite, activo }
// estado: lo que da estadoCupon (datos/admin).   onEditar()   onActivar(activo)
export default function TarjetaCupon({ cupon, estado, onEditar, onActivar }) {
    const { codigo, descripcion, minimo, desde, hasta, usos = 0, limite } = cupon;
    const apagado = estado === 'Vencido' || estado === 'Inactivo';

    return (
        <article className={`tarjeta-cupon ${apagado ? 'tarjeta-cupon--apagado' : ''}`} aria-label={`Cupón ${codigo}`}>
            <div className="tarjeta-cupon__cabecera">
                <h2 className="tarjeta-cupon__codigo">{codigo}</h2>
                <p className="tarjeta-cupon__valor">{valorCupon(cupon)}</p>
            </div>

            <div className="tarjeta-cupon__cuerpo">
                <p className="tarjeta-cupon__descripcion">{descripcion}</p>
                <p className="tarjeta-cupon__condiciones">
                    Mínimo: {minimo ? formatoPrecio(minimo) : '—'} · Vigencia: {diaMes(desde)} — {diaMes(hasta)}
                </p>
                <div className="tarjeta-cupon__usos">
                    <p>Usos: <strong>{usos}</strong> / {limite ?? 'Sin límite'}</p>
                    <EstadoBadge estado={estado} />
                </div>
                <div className="tarjeta-cupon__acciones">
                    <button type="button" className="btn btn--contorno btn--chico" onClick={onEditar}>
                        <Icono nombre="editar" tamanio={14} /> Editar
                    </button>
                    <button type="button" className="btn btn--contorno btn--chico" onClick={() => onActivar?.(!cupon.activo)}>
                        {cupon.activo ? 'Desactivar' : 'Activar'}
                    </button>
                </div>
            </div>
        </article>
    );
}
