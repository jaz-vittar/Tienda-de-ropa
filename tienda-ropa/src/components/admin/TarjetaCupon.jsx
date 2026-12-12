import { useState } from 'react';
import Icono from '../ui/Icono';
import EstadoBadge from '../ui/EstadoBadge';
import '../../styles/admin/clientes-cupones-devoluciones.css';

// Cupón con código copiable y barra de usos. Para ponerlas en grilla: contenedor .grilla-cupones
// cupon: { codigo, descuento: '15% OFF', descripcion, usos, limite, vence, estado: 'Activo' | 'Programado' | 'Vencido' | 'Inactivo' }
export default function TarjetaCupon({ cupon, onEditar, onEliminar }) {
    const { codigo, descuento, descripcion, usos = 0, limite, vence, estado } = cupon;
    const [copiado, setCopiado] = useState(false);
    const apagado = ['vencido', 'inactivo'].includes(String(estado).toLowerCase());
    const porcentaje = limite ? Math.min(100, (usos / limite) * 100) : 0;

    const copiar = async () => {
        try {
            await navigator.clipboard.writeText(codigo);
            setCopiado(true);
            setTimeout(() => setCopiado(false), 1800);
        } catch {
            // sin permiso de portapapeles: no hacemos nada
        }
    };

    return (
        <article className={`tarjeta-cupon ${apagado ? 'tarjeta-cupon--apagado' : ''}`}>
            <div className="tarjeta-cupon__cabecera">
                <p className="tarjeta-cupon__descuento">{descuento}</p>
                {estado && <EstadoBadge estado={estado} />}
            </div>

            <button type="button" className="tarjeta-cupon__codigo" onClick={copiar} aria-label={`Copiar código ${codigo}`}>
                <span>{codigo}</span>
                <span className="tarjeta-cupon__copiar" aria-live="polite">
                    {copiado ? <><Icono nombre="check" tamanio={14} /> Copiado</> : 'Copiar'}
                </span>
            </button>

            {descripcion && <p className="tarjeta-cupon__descripcion">{descripcion}</p>}

            <div className="tarjeta-cupon__usos">
                <div className="tarjeta-cupon__usos-texto">
                    <span>{usos}{limite ? ` / ${limite}` : ''} usos</span>
                    {vence && <span>Vence {vence}</span>}
                </div>
                {limite && (
                    <div className="tarjeta-cupon__barra" aria-hidden="true">
                        <span style={{ width: `${porcentaje}%` }} />
                    </div>
                )}
            </div>

            {(onEditar || onEliminar) && (
                <div className="tarjeta-cupon__acciones">
                    {onEditar && <button type="button" className="link-subrayado" onClick={onEditar}>Editar</button>}
                    {onEliminar && (
                        <button type="button" className="icono icono--chico icono--peligro" onClick={onEliminar} aria-label={`Eliminar cupón ${codigo}`}>
                            <Icono nombre="papelera" tamanio={16} />
                        </button>
                    )}
                </div>
            )}
        </article>
    );
}
