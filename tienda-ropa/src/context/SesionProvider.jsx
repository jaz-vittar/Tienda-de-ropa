import { useEffect, useState } from 'react';
import { SesionContext } from '../hooks/useSesion';
import * as cuentas from '../datos/usuarios';

const clave = 'hibia-sesion'; // dónde se guarda en el navegador

// Lo guardado en el navegador: { token, usuario } o null
function leerGuardada() {
    try {
        const guardada = JSON.parse(localStorage.getItem(clave));
        return guardada?.usuario ? guardada : null;
    } catch {
        return null;
    }
}

// Envuelve la app: la sesión queda al cambiar de página y al recargar
export default function SesionProvider({ children }) {
    const [sesion, setSesion] = useState(leerGuardada);

    useEffect(() => {
        if (sesion) localStorage.setItem(clave, JSON.stringify(sesion));
        else localStorage.removeItem(clave);
    }, [sesion]);

    const ingresar = (email, contrasena) => {
        const nueva = cuentas.ingresar(email, contrasena);
        if (nueva) setSesion(nueva);
        return nueva?.usuario ?? null;
    };

    const registrar = (datos) => {
        const nueva = cuentas.registrar(datos);
        if (nueva) setSesion(nueva);
        return nueva?.usuario ?? null;
    };

    // Ej: al guardar "Mis datos"
    const actualizarUsuario = (cambios) =>
        setSesion((s) => (s ? { ...s, usuario: { ...s.usuario, ...cambios } } : s));

    const valor = {
        usuario: sesion?.usuario ?? null,
        token: sesion?.token ?? null,
        ingresar,
        registrar,
        salir: () => setSesion(null),
        actualizarUsuario,
    };

    return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}
