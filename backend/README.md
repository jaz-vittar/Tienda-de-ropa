# Backend — Tienda de ropa

API REST en **Node + Express 5 + PostgreSQL**. Las rutas y los JSON están en [docs/contrato-api.md](../docs/contrato-api.md).

- API publicada: <https://tienda-de-ropa-p0wr.onrender.com/api> (base en Neon)
- Tienda que la usa: <https://tienda-de-ropa-hibia.vercel.app>

## Base de datos

13 tablas, definidas en [sql/schema.sql](sql/schema.sql). La pieza central es la **variante** (producto × color × talle, con su stock); los pedidos guardan una copia de cada prenda con el precio del momento.

![Diagrama entidad-relación de la base](../docs/diagrama-base.png)

## Correrlo en tu compu

No hace falta instalar PostgreSQL: en desarrollo usamos **PGlite** (un Postgres que viene como paquete de npm).

```bash
cd backend
npm install
cp .env.example .env      # en Windows: copy .env.example .env

# Terminal 1: la base (dejala abierta)
npm run db:local

# Terminal 2: crear tablas + datos de prueba (borra lo que haya), y levantar la API
npm run db:init
npm run dev               # se reinicia sola al guardar cambios
```

Probá en el navegador: <http://localhost:3000/api/salud> y <http://localhost:3000/api/productos>.

Para probar todas las rutas de una: `npm run probar` (prueba la API publicada en Render) o `npm run probar -- http://localhost:3000/api` (la local). Hace una compra de prueba y la cancela, así el stock queda igual. Después, `npm run limpiar-pruebas` borra esos pedidos cancelados de "Prueba automática" (usa la base del `.env`).

Usuarios de prueba: `admin@tienda.com` / `admin123` (dueña) · `sofia@hibia.com.ar` / `admin123` (admin) · `tomas@hibia.com.ar` / `vendedora123` (vendedora) · `cliente@tienda.com` / `cliente123`.
Cupones válidos: `HIBIA10` y `VERANO20` (desde $150.000). Cupón vencido: `INVIERNO20`.

## Carpetas

```
sql/schema.sql        tablas y relaciones
sql/seed.sql          datos de prueba, GENERADOS desde el catálogo del front con `npm run db:generar` (45 productos, 4 usuarios, 3 cupones, 5 pedidos)
scripts/              db-local (base PGlite) e init-db (carga schema + seed)
src/index.js          arma la app: CORS, JSON, rutas, errores
src/db.js             conexión (pool) y enTransaccion()
src/middlewares/      verificarToken, tokenOpcional, verificarRol, validar (zod), manejarErrores
src/rutas/            auth, catalogo, compra, cuenta, admin
src/servicios/        lógica que usan varias rutas: listado/detalle de productos, crear pedido, cambiar estado
src/utils/            ApiError, constantes (roles, estados, envío)
```

## Decisiones importantes

- **El total lo calcula el servidor.** El front manda solo `productoId`, color, talle y cantidad. Los precios salen de la base.
- **El stock se descuenta en una transacción** con `SELECT ... FOR UPDATE`. Si falta stock de un ítem, no se guarda nada del pedido, y dos compras simultáneas no pueden vender la misma última unidad.
- **Cancelar un pedido devuelve el stock.** Los cambios de estado permitidos están en `src/utils/constantes.js`.
- **El pago es simulado.** Con tarjeta o billetera el pedido queda `pagado` al instante; con transferencia queda `pendiente_pago` hasta que el admin lo marca como pagado.
- **Las contraseñas** se guardan con bcrypt, el login usa JWT (dura 7 días) y está limitado a 10 intentos cada 15 minutos.

## Publicarlo (Neon + Render)

1. **Base**: creá un proyecto gratis en [neon.tech](https://neon.tech) y copiá la *connection string* (termina en `?sslmode=require`).
2. Cargala desde tu compu: en el `.env` poné esa `DATABASE_URL`, borrá `PG_POOL_MAX` y corré `npm run db:init`.
3. **API**: en [render.com](https://render.com) → New → Web Service → conectá el repo.
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`
   - Health check path: `/api/salud`
   - Variables de entorno: `DATABASE_URL` (la de Neon), `JWT_SECRET` (un texto largo nuevo), `CORS_ORIGIN` (la URL del front en Vercel, por ejemplo `https://tienda.vercel.app,http://localhost:5173`)
4. Pasale a tu compañera la URL de Render: el front la usa en `VITE_API_URL`.

En el plan gratis, Render apaga la API después de 15 minutos sin uso; el primer pedido después tarda unos 50 segundos.

## Pendiente (no entra en el MVP)

- Email real de recuperar contraseña y emails automáticos de pedidos
- Pasarela de pago real (por ejemplo, Mercado Pago en modo prueba) y su webhook
- Subida de imágenes (hoy el admin manda URLs)
- Cotización de envío real por código postal
- CRUD de admin de categorías, clientes, cupones, devoluciones, banners y usuarios
- Contacto, newsletter y arrepentimiento
