import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import HeaderSimple from '../../components/tienda/HeaderSimple';
import PanelAcceso from '../../components/tienda/PanelAcceso';
import { useSesion } from '../../hooks/useSesion';
import { esDelPanel } from '../../utils/permisos';
import '../../styles/paginas/login.css';

// Foto de la izquierda: poné acá la ruta de la imagen real (ej: '/img/login.jpg')
const imagenLogin = null;

// /login  → pestaña "Ingresar"
// /login?modo=registro → pestaña "Crear cuenta"
// /login?modo=recuperar (o /recuperar-contrasena) → "Recuperar contraseña"
const modos = ['ingresar', 'registro', 'recuperar'];

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const [params] = useSearchParams();
    const modoInicial = modos.includes(params.get('modo')) ? params.get('modo') : 'ingresar';
    // Para mostrar un mensaje arriba del formulario (ej: "El email o la contraseña no son correctos.")
    const [error, setError] = useState('');

    const sesion = useSesion();

    // Si llegó desde una ruta protegida, vuelve ahí después de ingresar.
    // Si no: el equipo va al panel y los clientes a Mi cuenta.
    const destinoDe = (usuario) => location.state?.desde ?? (esDelPanel(usuario) ? '/admin' : '/cuenta');

    // Si ya había ingresado, no le mostramos el login
    if (sesion.usuario) return <Navigate to={destinoDe(sesion.usuario)} replace />;

    const ingresar = ({ email, contrasena }) => {
        const usuario = sesion.ingresar(email, contrasena);
        if (!usuario) return setError('El email o la contraseña no son correctos.');
        navigate(destinoDe(usuario), { replace: true });
    };

    const registrar = (datos) => {
        const usuario = sesion.registrar(datos);
        if (!usuario) return setError('Ya hay una cuenta con ese email. Probá ingresar.');
        navigate(location.state?.desde ?? '/cuenta', { replace: true });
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
