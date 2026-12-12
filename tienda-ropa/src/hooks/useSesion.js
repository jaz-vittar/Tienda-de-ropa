import { createContext, useContext } from 'react';

// Quién ingresó. Los datos los maneja <SesionProvider>.
export const SesionContext = createContext(null);

// En cualquier página o componente:
// const { usuario, token, ingresar, registrar, salir, actualizarUsuario } = useSesion();
// usuario: { id, nombre, email, telefono, rol } o null si nadie ingresó
// ingresar(email, contrasena) y registrar(datos) devuelven el usuario, o null si no se pudo
export function useSesion() {
    const sesion = useContext(SesionContext);
    if (!sesion) throw new Error('useSesion tiene que usarse adentro de <SesionProvider>');
    return sesion;
}
