import { useState } from 'react';
import Campo from '../ui/Campo';
import Casilla from '../ui/Casilla';
import '../../styles/tienda/ayuda.css';

// "Solicitud de cancelación" del botón de arrepentimiento
// pedidoInicial: número de pedido ya cargado (ej: si viene desde el detalle del pedido)
export default function FormArrepentimiento({ onEnviar, cargando = false, pedidoInicial = '' }) {
    const [datos, setDatos] = useState({ nombre: '', dni: '', email: '', pedido: pedidoInicial, comentario: '', confirmo: false });
    const cambiar = (campo) => (e) => {
        const valor = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setDatos((d) => ({ ...d, [campo]: valor }));
    };

    return (
        <form className="form-tarjeta" onSubmit={(e) => { e.preventDefault(); onEnviar?.(datos); }}>
            <h2 className="form-tarjeta__titulo">Solicitud de cancelación</h2>
            <div className="form-tarjeta__grilla form-tarjeta__grilla--asimetrica">
                <Campo etiqueta="Nombre y apellido" autoComplete="name" required value={datos.nombre} onChange={cambiar('nombre')} />
                <Campo etiqueta="DNI" inputMode="numeric" required value={datos.dni} onChange={cambiar('dni')} />
            </div>
            <Campo etiqueta="Email de la compra" tipo="email" autoComplete="email" required value={datos.email} onChange={cambiar('email')} />
            <Campo etiqueta="Número de pedido" placeholder="LU-000000" required value={datos.pedido} onChange={cambiar('pedido')} />
            <Campo etiqueta="Comentario (opcional)" tipo="textarea" value={datos.comentario} onChange={cambiar('comentario')} />
            <Casilla etiqueta="Confirmo que quiero cancelar la compra completa." required checked={datos.confirmo} onChange={cambiar('confirmo')} />
            <button type="submit" className="btn btn--ancho form-tarjeta__boton--ancho" disabled={cargando || !datos.confirmo}>
                {cargando ? 'Enviando…' : 'Enviar solicitud'}
            </button>
        </form>
    );
}
