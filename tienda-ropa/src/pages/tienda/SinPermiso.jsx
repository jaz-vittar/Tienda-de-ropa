import { Link, useNavigate } from 'react-router-dom';
import EstadoVacio from '../../components/ui/EstadoVacio';
import { useSesion } from '../../hooks/useSesion';
import '../../styles/paginas/no-encontrada.css';

// 403: ingresó, pero su rol no puede ver esa página (ej: un cliente que entra a /admin)
export default function SinPermiso() {
    const navigate = useNavigate();
    const { salir } = useSesion();

    const cambiarDeCuenta = () => {
        salir();
        navigate('/login', { replace: true });
    };

    return (
        <div className="no-encontrada contenedor">
            <EstadoVacio
                codigo="403"
                grande
                titulo="No tenés acceso a esta página"
                texto="Tu cuenta no tiene permiso para entrar acá. Si sos del equipo, ingresá con tu cuenta de la tienda."
            >
                <Link to="/" className="btn">Ir al inicio</Link>
                <button type="button" className="btn btn--contorno" onClick={cambiarDeCuenta}>Ingresar con otra cuenta</button>
            </EstadoVacio>
        </div>
    );
}
