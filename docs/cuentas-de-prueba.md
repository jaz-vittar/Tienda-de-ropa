# Cuentas y datos de prueba

Para entrar al sitio mientras lo probamos. Hay un solo login para todos (`/login`): según el rol, te lleva a la tienda o al panel (`/admin`).

> Son datos de prueba de `backend/sql/seed.sql`. Si se vuelve a cargar la base (`npm run db:init`), quedan así de nuevo.

## Usuarios

| Rol | Email | Contraseña | Nombre | Qué puede ver |
|---|---|---|---|---|
| Dueña | `admin@tienda.com` | `admin123` | Lucía Ferreyra | Todo el panel, incluida la sección **Usuarios** (cambiar roles) |
| Admin | `sofia@hibia.com.ar` | `admin123` | Sofía Ríos | Todo el panel menos Usuarios |
| Vendedora | `tomas@hibia.com.ar` | `vendedora123` | Tomás Leal | Dashboard, Productos, Pedidos y Devoluciones |
| Cliente | `cliente@tienda.com` | `cliente123` | Camila Méndez | La tienda y **Mi cuenta** (pedidos, datos, favoritos). Si entra a `/admin` ve el aviso 403 |

También se puede crear una cuenta nueva desde **Crear cuenta**: queda como cliente.

## Cupones

| Código | Qué hace | Condición |
|---|---|---|
| `HIBIA10` | 10% off | — |
| `VERANO20` | 20% off | Compras desde $150.000 |
| `INVIERNO20` | — | **Vencido**: sirve para probar el mensaje de error |

## Pagos (checkout)

No hay cobro real ni se cargan datos de tarjeta: se elige el medio (tarjeta, billetera virtual o transferencia), se aceptan los términos y el pedido queda creado. Los pedidos nuevos se numeran desde el 1001.

## Envíos

- A domicilio: $6.000 · A sucursal: $3.500 · Retiro en el local: gratis.
- Envío gratis desde $250.000.
- Códigos postales de Tucumán para probar: `4000` (San Miguel de Tucumán), `4107` (Yerba Buena).

## Dónde está cada cosa

- Front (Vercel): <https://tienda-de-ropa-hibia.vercel.app/> (se actualiza solo con cada push a `main`).
- API (Render): <https://tienda-de-ropa-p0wr.onrender.com/api> (la primera vez que se usa en el día tarda ~1 minuto en despertar).
- Contrato de la API: [contrato-api.md](contrato-api.md).
