import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { query } from '../db.js';
import { firmarToken, verificarToken } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import { ApiError, noEncontrado } from '../utils/errores.js';

const router = Router();

const formatoUsuario = (u) => ({ id: u.id, nombre: u.nombre, email: u.email, telefono: u.telefono, dni: u.dni ?? null, foto: u.foto ?? null, rol: u.rol });

const email = z.string().trim().toLowerCase().email('Email inválido');

// Máximo 10 intentos de login por IP cada 15 minutos
const limiteLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new ApiError(429, 'DEMASIADOS_INTENTOS', 'Demasiados intentos. Probá de nuevo en 15 minutos')),
});

router.post('/registro', validar(z.object({
    nombre: z.string().trim().min(2, 'Ingresá tu nombre'),
    email,
    password: z.string().min(6, 'Mínimo 6 caracteres'),
})), async (req, res) => {
    const { nombre, email, password } = req.body;
    const existe = await query('SELECT 1 FROM usuarios WHERE email = $1', [email]);
    if (existe.rowCount) throw new ApiError(409, 'EMAIL_REGISTRADO', 'Ya hay una cuenta con ese email', { email: 'Ya está registrado' });

    const hash = await bcrypt.hash(password, 10);
    const { rows } = await query(
        'INSERT INTO usuarios (nombre, email, password_hash) VALUES ($1, $2, $3) RETURNING *',
        [nombre, email, hash],
    );
    res.status(201).json({ token: firmarToken(rows[0]), usuario: formatoUsuario(rows[0]) });
});

router.post('/login', limiteLogin, validar(z.object({ email, password: z.string().min(1, 'Ingresá tu contraseña') })), async (req, res) => {
    const { rows } = await query('SELECT * FROM usuarios WHERE email = $1', [req.body.email]);
    const usuario = rows[0];
    // Mismo mensaje si no existe o si la clave está mal (no revelamos qué emails existen)
    if (!usuario || !(await bcrypt.compare(req.body.password, usuario.password_hash))) {
        throw new ApiError(401, 'CREDENCIALES_INVALIDAS', 'Email o contraseña incorrectos');
    }
    res.json({ token: firmarToken(usuario), usuario: formatoUsuario(usuario) });
});

router.get('/yo', verificarToken, async (req, res) => {
    const { rows } = await query('SELECT * FROM usuarios WHERE id = $1', [req.usuario.id]);
    if (!rows[0]) throw noEncontrado('El usuario');
    res.json({ usuario: formatoUsuario(rows[0]) });
});

// PENDIENTE: mandar el email con el link. Por ahora responde 204 siempre.
router.post('/recuperar', validar(z.object({ email })), (_req, res) => {
    res.status(204).end();
});

export { formatoUsuario };
export default router;
