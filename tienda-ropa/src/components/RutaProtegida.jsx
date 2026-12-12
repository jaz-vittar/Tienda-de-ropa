import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSesion } from '../hooks/useSesion';

// Envuelve rutas que necesitan sesión (en App.jsx):
//   <Route element={<RutaProtegida />}> ... </Route>                        cualquiera que haya ingresado
//   <Route element={<RutaProtegida roles={['admin', 'duena']} />}> ... </Route>  solo esos roles
// Sin sesión: va a /login y, al entrar, vuelve a la página que quería ver.
// Con sesión pero sin el rol: muestra sinPermiso (por defecto, la página /sin-permiso).
export default function RutaProtegida({ roles, sinPermiso, children }) {
    const { usuario } = useSesion();
    const { pathname, search } = useLocation();

    if (!usuario) {
        return <Navigate to="/login" replace state={{ desde: pathname + search }} />;
    }

    if (roles && !roles.includes(usuario.rol)) {
        return sinPermiso ?? <Navigate to="/sin-permiso" replace />;
    }

    return children ?? <Outlet />;
}
