// "Recibir novedades" todavía no tiene lugar en la API: se guarda en este navegador, uno por cuenta.
// (El DNI ya se guarda en la base: viene en usuario.dni.)
const clave = (usuario) => `hibia-datos-${usuario.id}`;

export function leerDatosCuenta(usuario) {
    if (!usuario?.id) return {};
    try {
        return JSON.parse(localStorage.getItem(clave(usuario)) ?? '{}') ?? {};
    } catch {
        return {};
    }
}

export function guardarDatosCuenta(usuario, datos) {
    if (!usuario?.id) return;
    localStorage.setItem(clave(usuario), JSON.stringify({ ...leerDatosCuenta(usuario), ...datos }));
}

// 7 u 8 números (igual que en el checkout)
export const dniValido = (dni) => /^\d{7,8}$/.test(dni);
