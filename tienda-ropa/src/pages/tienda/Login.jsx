import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import HeaderSimple from '../../components/tienda/HeaderSimple';
import PanelAcceso from '../../components/tienda/PanelAcceso';
import { useSesion } from '../../hooks/useSesion';
import { esDelPanel } from '../../utils/permisos';
import '../../styles/paginas/login.css';

// Foto de la izquierda
const imagenLogin = '/img/productos/vestidos/vestido-kolding/crudo-2.jpg';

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
    const [cargando, setCargando] = useState(false);   // mientras responde la API (el botón queda deshabilitado)

    const sesion = useSesion();

    // Si llegó desde una ruta protegida, vuelve ahí después de ingresar.
    // Si no: el equipo va al panel y los clientes a Mi cuenta.
    const destinoDe = (usuario) => location.state?.desde ?? (esDelPanel(usuario) ? '/admin' : '/cuenta');

    // Si ya había ingresado, no le mostramos el login
    if (sesion.usuario) return <Navigate to={destinoDe(sesion.usuario)} replace />;

    // Llama a la API y, si sale mal, muestra el mensaje que manda el back
    const conApi = async (accion) => {
        setError('');
        setCargando(true);
        try {
            await accion();
        } catch (e) {
            if (e.codigo === 'EMAIL_REGISTRADO') setError('Ya hay una cuenta con ese email. Probá ingresar.');
            else if (e.codigo === 'DATOS_INVALIDOS') setError(Object.values(e.campos)[0] ?? e.mensaje);
            else setError(e.mensaje ?? 'Algo salió mal. Probá de nuevo.');
        } finally {
            setCargando(false);
        }
    };

    const ingresar = ({ email, contrasena }) => conApi(async () => {
        const usuario = await sesion.ingresar(email, contrasena);
        navigate(destinoDe(usuario), { replace: true });
    });

    const registrar = (datos) => conApi(async () => {
        await sesion.registrar(datos);
        navigate(location.state?.desde ?? '/cuenta', { replace: true });
    });

    // El back responde siempre igual (no dice si el email existe); el formulario muestra "te enviamos el link"
    const recuperar = (email) => sesion.recuperar(email).catch(() => {});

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
                        onRecuperar={recuperar}
                        onCambiarModo={() => setError('')}
                        error={error}
                        cargando={cargando}
                    />
                </div>
            </main>
        </div>
    );
}
