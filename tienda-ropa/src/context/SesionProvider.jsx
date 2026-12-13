import { useEffect, useState } from 'react';
import { SesionContext } from '../hooks/useSesion';
import { auth, CLAVE_SESION, EVENTO_SESION_VENCIDA } from '../api';

// Lo guardado en el navegador: { token, usuario } o null
function leerGuardada() {
    try {
        const guardada = JSON.parse(localStorage.getItem(CLAVE_SESION));
        return guardada?.token && guardada?.usuario ? guardada : null;
    } catch {
        return null;
    }
}

// Envuelve la app: la sesión queda al cambiar de página y al recargar.
// El login y el registro van contra la API (POST /auth/login y /auth/registro).
export default function SesionProvider({ children }) {
    const [sesion, setSesion] = useState(leerGuardada);

    useEffect(() => {
        if (sesion) localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
        else localStorage.removeItem(CLAVE_SESION);
    }, [sesion]);

    // Al abrir la tienda, revisamos que el token guardado siga sirviendo y traemos los datos al día
    // (por ejemplo, si le cambiaron el rol). Si venció, cliente.js avisa y se cierra la sesión.
    const [tokenInicial] = useState(() => leerGuardada()?.token);   // solo el de cuando se abrió la página
    useEffect(() => {
        if (!tokenInicial) return;
        auth.yo()
            .then(({ usuario }) => setSesion((s) => (s?.token === tokenInicial ? { ...s, usuario } : s)))
            .catch(() => {});   // sin conexión: seguimos con lo guardado
    }, [tokenInicial]);

    useEffect(() => {
        const cerrar = () => setSesion(null);
        window.addEventListener(EVENTO_SESION_VENCIDA, cerrar);
        return () => window.removeEventListener(EVENTO_SESION_VENCIDA, cerrar);
    }, []);

    // Devuelven el usuario. Si sale mal tiran un ErrorApi: error.mensaje trae el texto para mostrar
    // (401 email o contraseña incorrectos · 409 email ya registrado · 429 demasiados intentos).
    const ingresar = async (email, contrasena) => {
        const nueva = await auth.ingresar(email.trim(), contrasena);
        setSesion(nueva);
        return nueva.usuario;
    };

    const registrar = async ({ nombre, apellido = '', email, contrasena }) => {
        const nueva = await auth.registrar({ nombre: `${nombre.trim()} ${apellido.trim()}`.trim(), email: email.trim(), password: contrasena });
        setSesion(nueva);
        return nueva.usuario;
    };

    // Ej: al guardar "Mis datos"
    const actualizarUsuario = (cambios) =>
        setSesion((s) => (s ? { ...s, usuario: { ...s.usuario, ...cambios } } : s));

    const valor = {
        usuario: sesion?.usuario ?? null,
        token: sesion?.token ?? null,
        ingresar,
        registrar,
        recuperar: (email) => auth.recuperar(email.trim()),
        salir: () => setSesion(null),
        actualizarUsuario,
    };

    return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}
