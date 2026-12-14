import { useState } from 'react';
import { Link } from 'react-router-dom';
import Campo from '../ui/Campo';
import Aviso from '../ui/Aviso';
import '../../styles/tienda/login-registro.css';

// "Recuperar contraseña": pide el email y avisa que todavía no se manda el link.
// onEnviar(email) → POST /auth/recuperar. Cuando el back mande emails, se vuelve a poner el texto del link.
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
            <p className="form-acceso__ayuda">Ingresá el email de tu cuenta.</p>

            {enviado ? (
                <Aviso tipo="info" icono="mail">
                    Por ahora la tienda no manda emails, así que el cambio de contraseña todavía no se puede hacer desde acá.
                    Si no recordás la contraseña de <strong>{email}</strong>, escribinos desde <Link to="/ayuda">Ayuda</Link>.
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

            {!enviado && (
                <button type="submit" className="btn form-acceso__boton form-acceso__boton--separado">Continuar</button>
            )}
            <button type="button" className="form-acceso__volver" onClick={onVolver}>Volver a ingresar</button>
            {pie && <p className="form-acceso__pie">{pie}</p>}
        </form>
    );
}
