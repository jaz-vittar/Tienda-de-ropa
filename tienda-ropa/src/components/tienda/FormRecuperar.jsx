import { useState } from 'react';
import Campo from '../ui/Campo';
import Aviso from '../ui/Aviso';
import '../../styles/tienda/login-registro.css';

// "Recuperar contraseña": pide el email y muestra el aviso de enviado.
// onEnviar(email) → para conectar el envío del link más adelante
export default function FormRecuperar({ onEnviar, onVolver, pie }) {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [enviado, setEnviado] = useState(false);

    const enviar = (e) => {
        e.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
            setError('Ingresá un email válido.');
            return;
        }
        onEnviar?.(email);
        setEnviado(true);
    };

    return (
        <form className="form-acceso" noValidate onSubmit={enviar}>
            <h1 className="form-acceso__titulo">Recuperar contraseña</h1>
            <p className="form-acceso__ayuda">Te mandamos un link para crear una contraseña nueva.</p>

            {enviado ? (
                <Aviso tipo="exito">
                    Listo. Si <strong>{email}</strong> tiene una cuenta en Hibia, en unos minutos te llega el link. Revisá también el correo no deseado.
                </Aviso>
            ) : (
                <Campo
                    etiqueta="Email"
                    tipo="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    error={error}
                />
            )}

            <button type="submit" className="btn form-acceso__boton form-acceso__boton--separado">
                {enviado ? 'Reenviar link' : 'Enviar link'}
            </button>
            <button type="button" className="form-acceso__volver" onClick={onVolver}>Volver a ingresar</button>
            {pie && <p className="form-acceso__pie">{pie}</p>}
        </form>
    );
}
