import { z } from 'zod';
import { ApiError } from '../utils/errores.js';

// Mensajes de error de zod en español (los que no escribimos a mano)
z.config(z.locales.es());

// Valida req.body (o req.query) con un esquema de zod y deja el resultado limpio.
// Uso: router.post('/x', validar(esquema), handler)
export const validar = (esquema, origen = 'body') => (req, _res, next) => {
    const resultado = esquema.safeParse(req[origen] ?? {});
    if (!resultado.success) {
        const campos = {};
        for (const problema of resultado.error.issues) {
            const campo = problema.path.join('.') || origen;
            campos[campo] ??= problema.message;
        }
        throw new ApiError(400, 'DATOS_INVALIDOS', 'Revisá los datos marcados', campos);
    }
    if (origen === 'body') req.body = resultado.data;
    else req.datos = resultado.data;   // en Express 5 req.query no se puede reemplazar
    next();
};
