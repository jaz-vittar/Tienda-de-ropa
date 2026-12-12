import { useState } from 'react';
import Campo from '../ui/Campo';
import CampoContrasena from '../ui/CampoContrasena';
import Casilla from '../ui/Casilla';
import Aviso from '../ui/Aviso';
import '../../styles/tienda/login-registro.css';

export default function FormRegistro({ onRegistrar, error, cargando = false, pie }) {
    const [datos, setDatos] = useState({ nombre: '', apellido: '', email: '', contrasena: '', novedades: false });
    const cambiar = (campo) => (e) => {
        const valor = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setDatos((d) => ({ ...d, [campo]: valor }));
    };

    return (
        <form className="form-acceso" onSubmit={(e) => { e.preventDefault(); onRegistrar?.(datos); }}>
            <h1 className="form-acceso__titulo">Creá tu cuenta</h1>
            {error && <Aviso tipo="error">{error}</Aviso>}

            <div className="form-acceso__doble">
                <Campo etiqueta="Nombre" autoComplete="given-name" required value={datos.nombre} onChange={cambiar('nombre')} />
                <Campo etiqueta="Apellido" autoComplete="family-name" required value={datos.apellido} onChange={cambiar('apellido')} />
            </div>
            <Campo etiqueta="Email" tipo="email" placeholder="nombre@email.com" autoComplete="email" required value={datos.email} onChange={cambiar('email')} />
            <CampoContrasena autoComplete="new-password" minLength={8} required value={datos.contrasena} onChange={cambiar('contrasena')} />
            <Casilla etiqueta="Quiero recibir novedades y promociones" checked={datos.novedades} onChange={cambiar('novedades')} />

            <button type="submit" className="btn form-acceso__boton" disabled={cargando}>
                {cargando ? 'Creando…' : 'Crear cuenta'}
            </button>
            {pie && <p className="form-acceso__pie">{pie}</p>}
        </form>
    );
}
