import { useState } from 'react';
import Campo from '../ui/Campo';
import '../../styles/tienda/ayuda.css';

const motivosPorDefecto = ['Consulta sobre un pedido', 'Cambios y devoluciones', 'Talles', 'Pagos', 'Otro'];

// "Escribinos"
export default function FormContacto({ motivos = motivosPorDefecto, onEnviar, cargando = false }) {
    const [datos, setDatos] = useState({ nombre: '', email: '', pedido: '', motivo: motivos[0], mensaje: '' });
    const cambiar = (campo) => (e) => setDatos((d) => ({ ...d, [campo]: e.target.value }));

    return (
        <form className="form-tarjeta" onSubmit={(e) => { e.preventDefault(); onEnviar?.(datos); }}>
            <h2 className="form-tarjeta__titulo">Escribinos</h2>
            <div className="form-tarjeta__grilla">
                <Campo etiqueta="Nombre" autoComplete="name" required value={datos.nombre} onChange={cambiar('nombre')} />
                <Campo etiqueta="Email" tipo="email" autoComplete="email" required value={datos.email} onChange={cambiar('email')} />
                <Campo etiqueta="Número de pedido (opcional)" placeholder="LU-000000" value={datos.pedido} onChange={cambiar('pedido')} />
                <Campo etiqueta="Motivo" tipo="select" opciones={motivos} value={datos.motivo} onChange={cambiar('motivo')} />
            </div>
            <Campo etiqueta="Mensaje" tipo="textarea" required value={datos.mensaje} onChange={cambiar('mensaje')} />
            <button type="submit" className="btn form-tarjeta__boton" disabled={cargando}>
                {cargando ? 'Enviando…' : 'Enviar mensaje'}
            </button>
        </form>
    );
}
