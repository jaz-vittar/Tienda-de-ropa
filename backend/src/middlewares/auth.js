import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/errores.js';

const SECRETO = process.env.JWT_SECRET;
if (!SECRETO) throw new Error('Falta JWT_SECRET en el .env');

export const firmarToken = (usuario) =>
    jwt.sign({ id: usuario.id, rol: usuario.rol }, SECRETO, { expiresIn: '7d' });

function leerToken(req) {
    const [tipo, token] = (req.headers.authorization ?? '').split(' ');
    return tipo === 'Bearer' && token ? token : null;
}

// Exige token válido. Deja { id, rol } en req.usuario
export function verificarToken(req, _res, next) {
    const token = leerToken(req);
    if (!token) throw new ApiError(401, 'SIN_TOKEN', 'Tenés que iniciar sesión');
    try {
        req.usuario = jwt.verify(token, SECRETO);
        next();
    } catch {
        throw new ApiError(401, 'TOKEN_INVALIDO', 'Tu sesión venció, volvé a ingresar');
    }
}

// Si hay token lo lee, si no sigue como invitado (para el checkout)
export function tokenOpcional(req, _res, next) {
    const token = leerToken(req);
    if (token) {
        try {
            req.usuario = jwt.verify(token, SECRETO);
        } catch {
            // token vencido en el checkout: sigue como invitado
        }
    }
    next();
}

// Uso: router.get('/x', verificarToken, verificarRol('admin', 'duena'), ...)
export const verificarRol = (...roles) => (req, _res, next) => {
    if (!roles.includes(req.usuario?.rol)) {
        throw new ApiError(403, 'SIN_PERMISO', 'No tenés permiso para hacer esto');
    }
    next();
};
