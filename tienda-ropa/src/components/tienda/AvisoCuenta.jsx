import '../../styles/tienda/checkout.css';

// Franja crema del checkout: "¿Ya tenés cuenta?" + Iniciar sesión
export default function AvisoCuenta({ onIniciarSesion, texto = '¿Ya tenés cuenta? Tus datos se completan solos.' }) {
    return (
        <div className="aviso-cuenta">
            <p>{texto}</p>
            <button type="button" className="btn btn--chico" onClick={onIniciarSesion}>Iniciar sesión</button>
        </div>
    );
}
