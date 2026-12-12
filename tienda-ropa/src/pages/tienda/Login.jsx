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
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    // Si llegó desde una ruta protegida, vuelve ahí después de ingresar
    const destino = location.state?.desde ?? '/cuenta';

    const ingresar = async ({ email, contrasena, recordar }) => {
        setError('');
        setCargando(true);
        try {
            // TODO: acá va la llamada al back con { email, contrasena, recordar }
            console.log('ingresar', { email, recordar, conContrasena: Boolean(contrasena) });
            await new Promise((resolver) => setTimeout(resolver, 800));
            navigate(destino, { replace: true });
        } catch {
            setError('El email o la contraseña no son correctos.');
        } finally {
            setCargando(false);
        }
    };

    const registrar = async (datos) => {
        setError('');
        setCargando(true);
        try {
            // TODO: acá va la llamada al back con los datos del registro
            console.log('registrar', { ...datos, contrasena: undefined });
            await new Promise((resolver) => setTimeout(resolver, 800));
            navigate('/cuenta', { replace: true });
        } catch {
            setError('No pudimos crear tu cuenta. Probá de nuevo en unos minutos.');
        } finally {
            setCargando(false);
        }
    };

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
                        cargando={cargando}
                    />
                </div>
            </main>
        </div>
    );
}
