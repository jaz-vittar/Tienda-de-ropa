import express from 'express';
import cors from 'cors';
import { pool } from './db.js';
import { manejarErrores, rutaNoEncontrada } from './middlewares/errores.js';
import auth from './rutas/auth.js';
import catalogo from './rutas/catalogo.js';
import compra from './rutas/compra.js';
import cuenta from './rutas/cuenta.js';
import admin from './rutas/admin.js';

const app = express();

// Solo el front (local y publicado) puede llamar a la API desde el navegador
const origenes = (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(',').map((o) => o.trim());
app.use(cors({ origin: origenes }));
app.use(express.json({ limit: '1mb' }));

// Para ver si la API y la base están vivas (Render lo usa como health check)
app.get('/api/salud', async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ ok: true });
});

app.use('/api/auth', auth);
app.use('/api', catalogo);
app.use('/api', compra);
app.use('/api/cuenta', cuenta);
app.use('/api/admin', admin);

app.use(rutaNoEncontrada);
app.use(manejarErrores);

const PUERTO = Number(process.env.PORT ?? 3000);
app.listen(PUERTO, () => console.log(`API escuchando en http://localhost:${PUERTO}/api`));
