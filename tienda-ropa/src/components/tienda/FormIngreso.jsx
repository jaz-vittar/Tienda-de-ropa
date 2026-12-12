import { useState } from 'react';
import Campo from '../ui/Campo';
import CampoContrasena from '../ui/CampoContrasena';
import Casilla from '../ui/Casilla';
import Aviso from '../ui/Aviso';
import '../../styles/tienda/login-registro.css';

// Sirve para la tienda ("Ingresá a tu cuenta") y para el panel ("Ingresar al panel")
export default function FormIngreso({
    titulo = 'Ingresá a tu cuenta', subtitulo, onIngresar, onOlvide, error, cargando = false,
    conRecordar = true, pie,
}) {
    const [datos, setDatos] = useState({ email: '', contrasena: '', recordar: false });
    const cambiar = (campo) => (e) => {
        const valor = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setDatos((d) => ({ ...d, [campo]: valor }));
    };

    return (
        <form className="form-acceso" onSubmit={(e) => { e.preventDefault(); onIngresar?.(datos); }}>
            <h1 className="form-acceso__titulo">{titulo}</h1>
            {subtitulo && <p className="form-acceso__subtitulo">{subtitulo}</p>}
            {error && <Aviso tipo="error">{error}</Aviso>}

            <Campo etiqueta="Email" tipo="email" placeholder="nombre@email.com" autoComplete="email" required value={datos.email} onChange={cambiar('email')} />
            <CampoContrasena autoComplete="current-password" required value={datos.contrasena} onChange={cambiar('contrasena')} />

            {(conRecordar || onOlvide) && (
                <div className="form-acceso__fila">
                    {conRecordar && <Casilla etiqueta="Recordarme" checked={datos.recordar} onChange={cambiar('recordar')} />}
                    {onOlvide && <button type="button" className="form-acceso__olvide" onClick={onOlvide}>Olvidé mi contraseña</button>}
                </div>
            )}

            <button type="submit" className="btn form-acceso__boton" disabled={cargando}>
                {cargando ? 'Ingresando…' : 'Ingresar'}
            </button>
            {pie && <p className="form-acceso__pie">{pie}</p>}
        </form>
    );
}
