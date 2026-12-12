import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import HeaderSimple from '../../components/tienda/HeaderSimple';
import PanelAcceso from '../../components/tienda/PanelAcceso';
import '../../styles/paginas/login.css';

// Foto de la izquierda: poné acá la ruta de la imagen real (ej: '/img/login.jpg')
const imagenLogin = null;

// /ingresar  → pestaña "Ingresar"
// /ingresar?modo=registro → pestaña "Crear cuenta"
// /ingresar?modo=recuperar (o /recuperar-contrasena) → "Recuperar contraseña"
const modos = ['ingresar', 'registro', 'recuperar'];

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const [params] = useSearchParams();
    const modoInicial = modos.includes(params.get('modo')) ? params.get('modo') : 'ingresar';
    // Para mostrar un mensaje arriba del formulario (ej: "El email o la contraseña no son correctos.")
    const [error, setError] = useState('');

    // Si llegó desde una ruta protegida, vuelve ahí después de ingresar
    const destino = location.state?.desde ?? '/cuenta';

    // Por ahora ingresar y crear cuenta llevan directo a Mi cuenta.
    // Cuando armemos las rutas protegidas, acá se guarda la sesión.
    const ingresar = () => navigate(destino, { replace: true });
    const registrar = () => navigate('/cuenta', { replace: true });

    return (
        <div className="pagina-login">
            <HeaderSimple
                volver={{ texto: 'Volver a la tienda', to: '/' }}
                seguridad="Tus datos están protegidos"
            />
            <main className="pagina-login__contenido">
                <div className="pagina-login__imagen">
                    {imagenLogin && <img src={imagenLogin} alt="" />}
                </div>
                <div className="pagina-login__formulario anim-subir">
                    <PanelAcceso
                        key={modoInicial}
                        modoInicial={modoInicial}
                        onIngresar={ingresar}
                        onRegistrar={registrar}
                        onCambiarModo={() => setError('')}
                        error={error}
                    />
                </div>
            </main>
        </div>
    );
}
