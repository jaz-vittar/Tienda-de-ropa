import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import HeaderSimple from '../../components/tienda/HeaderSimple';
import PanelAcceso from '../../components/tienda/PanelAcceso';
import '../../styles/paginas/login.css';

// Foto de la izquierda: poné acá la ruta de la imagen real (ej: '/img/login.jpg')
const imagenLogin = null;

// /ingresar  → pestaña "Ingresar"
// /ingresar?modo=registro → pestaña "Crear cuenta"
export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const [params] = useSearchParams();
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
                        modoInicial={params.get('modo') === 'registro' ? 'registro' : 'ingresar'}
                        onIngresar={ingresar}
                        onRegistrar={registrar}
                        onOlvide={() => navigate('/recuperar-contrasena')}
                        onCambiarModo={() => setError('')}
                        error={error}
                    />
                </div>
            </main>
        </div>
    );
}
