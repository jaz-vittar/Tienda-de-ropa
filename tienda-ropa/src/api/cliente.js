// Cómo habla el front con la API (docs/contrato-api.md). Todas las llamadas pasan por pedir().
// La dirección sale de VITE_API_URL. Si no está, usa la API publicada en Render.
// Para usar el back local: crear tienda-ropa/.env.local con VITE_API_URL=http://localhost:3000/api

export const BASE = (import.meta.env?.VITE_API_URL ?? 'https://tienda-de-ropa-p0wr.onrender.com/api').replace(/\/$/, '');

// Dónde guarda la sesión SesionProvider: de ahí sacamos el token
export const CLAVE_SESION = 'hibia-sesion';

function tokenGuardado() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_SESION))?.token ?? null;
    } catch {
        return null;
    }
}

// Error de la API con lo que manda el back: { error, mensaje, campos }
// status: 400 datos inválidos · 401 sin sesión · 403 sin permiso · 404 no existe · 409 conflicto (stock, cupón...)
// codigo: 'STOCK_INSUFICIENTE', 'CUPON_INVALIDO', 'EMAIL_REGISTRADO'... · campos: { email: 'Ya está registrado' }
export class ErrorApi extends Error {
    constructor(status, codigo, mensaje, campos = {}) {
        super(mensaje);
        this.mensaje = mensaje;   // el texto para mostrar (igual que error.message)
        this.status = status;
        this.codigo = codigo;
        this.campos = campos;
    }
}

// Cuando el token vence, avisamos para que SesionProvider cierre la sesión
export const EVENTO_SESION_VENCIDA = 'hibia:sesion-vencida';

// pedir('/productos', { query: { categoria: 'vestidos' } })
// pedir('/pedidos', { metodo: 'POST', body: { ... } })
// Devuelve el JSON de la respuesta (o null si no trae nada). Si sale mal, tira un ErrorApi.
export async function pedir(ruta, { metodo = 'GET', body, query, token = tokenGuardado() } = {}) {
    let url = BASE + ruta;
    if (query) {
        const params = new URLSearchParams();
        for (const [clave, valor] of Object.entries(query)) {
            if (valor == null || valor === '' || (Array.isArray(valor) && !valor.length)) continue;
            params.set(clave, Array.isArray(valor) ? valor.join(',') : valor);
        }
        if (params.size) url += `?${params}`;
    }

    let respuesta;
    try {
        respuesta = await fetch(url, {
            method: metodo,
            headers: {
                ...(body !== undefined && { 'Content-Type': 'application/json' }),
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new ErrorApi(0, 'SIN_CONEXION', 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo.');
    }

    const texto = await respuesta.text();
    let datos;
    try {
        datos = texto ? JSON.parse(texto) : null;
    } catch {
        datos = null;
    }

    if (!respuesta.ok) {
        if (respuesta.status === 401 && token) window.dispatchEvent(new Event(EVENTO_SESION_VENCIDA));
        throw new ErrorApi(
            respuesta.status,
            datos?.error ?? 'ERROR',
            datos?.mensaje ?? 'Algo salió mal. Probá de nuevo en un rato.',
            datos?.campos ?? {},
        );
    }
    return datos;
}
