import { ApiError } from '../utils/errores.js';

export function rutaNoEncontrada(req, _res, next) {
    next(new ApiError(404, 'RUTA_NO_ENCONTRADA', `No existe ${req.method} ${req.originalUrl}`));
}

// Todas las respuestas de error tienen la forma { error, mensaje, campos? }
// eslint-disable-next-line no-unused-vars
export function manejarErrores(err, _req, res, _next) {
    if (err instanceof ApiError) {
        return res.status(err.status).json({ error: err.error, mensaje: err.message, ...(err.campos && { campos: err.campos }) });
    }
    // JSON mal formado en el body
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'JSON_INVALIDO', mensaje: 'El cuerpo no es un JSON válido' });
    }
    // Choques de la base: email o slug repetido
    if (err.code === '23505') {
        return res.status(409).json({ error: 'DUPLICADO', mensaje: 'Ya existe un registro con esos datos' });
    }
    console.error(err);
    res.status(500).json({ error: 'ERROR_SERVIDOR', mensaje: 'Algo salió mal, probá de nuevo' });
}
