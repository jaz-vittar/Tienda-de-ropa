// Cuentas de ejemplo para probar el login (mismos roles que docs/contrato-api.md).
// Cuando esté la API, ingresar() se reemplaza por POST /auth/login, que devuelve lo mismo: { token, usuario }.

// Roles del contrato: código -> texto en pantalla
export const nombresRoles = {
    cliente: 'Cliente',
    vendedora: 'Vendedora',
    admin: 'Admin',
    duena: 'Dueña',
};

// Las dos primeras son las del seed del back
const cuentas = [
    { id: 1, nombre: 'Lucía Ferreyra', email: 'admin@tienda.com', contrasena: 'admin123', telefono: '381 400 1200', rol: 'duena' },
    { id: 5, nombre: 'Camila Méndez', email: 'cliente@tienda.com', contrasena: 'cliente123', telefono: '381 555 1234', rol: 'cliente' },
    { id: 2, nombre: 'Sofía Ríos', email: 'sofia@hibia.com.ar', contrasena: 'admin123', telefono: '381 400 1201', rol: 'admin' },
    { id: 3, nombre: 'Tomás Leal', email: 'tomas@hibia.com.ar', contrasena: 'vendedora123', telefono: '381 400 1202', rol: 'vendedora' },
];

// Sin la contraseña, como lo manda el back
const sinContrasena = ({ id, nombre, email, telefono, rol }) => ({ id, nombre, email, telefono, rol });

// { token, usuario } si el email y la contraseña coinciden; si no, null
export function ingresar(email, contrasena) {
    const cuenta = cuentas.find((c) => c.email === email.trim().toLowerCase() && c.contrasena === contrasena);
    if (!cuenta) return null;
    return { token: `token-de-ejemplo-${cuenta.id}`, usuario: sinContrasena(cuenta) };
}

// Crear cuenta: siempre nace como cliente. null si el email ya existe (el back responde 409).
export function registrar({ nombre, apellido, email }) {
    const mail = email.trim().toLowerCase();
    if (cuentas.some((c) => c.email === mail)) return null;
    const usuario = { id: Date.now(), nombre: `${nombre.trim()} ${apellido.trim()}`, email: mail, telefono: '', rol: 'cliente' };
    return { token: `token-de-ejemplo-${usuario.id}`, usuario };
}
