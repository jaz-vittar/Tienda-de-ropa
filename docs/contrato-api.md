# Contrato de la API — Tienda de ropa

Acuerdo entre front y back: qué rutas existen, qué reciben y qué devuelven.
Si alguien necesita cambiar algo, lo cambia **acá primero** y avisa a la otra.

- Base: `http://localhost:3000/api` en desarrollo, `https://<render>/api` en producción (el front lo lee de `VITE_API_URL`).
- Todo es JSON. Precios en **pesos enteros** (`189000`), fechas en **ISO** (`2026-12-12T10:30:00Z`); el front las formatea.
- Rutas con 🔒 llevan `Authorization: Bearer <token>`. Con 🔒admin, además el rol tiene que ser `duena`, `admin` o `vendedora`.
- **Prioridad**: lo marcado **[MVP]** es lo que entra para el lunes 14/12. El resto, si da el tiempo (y si no, va al informe como pendiente).

---

## 1. Valores compartidos (se llaman igual en los dos lados)

### Roles
| Código | Texto en pantalla |
|---|---|
| `cliente` | Cliente |
| `vendedora` | Vendedora |
| `admin` | Admin |
| `duena` | Dueña |

### Estados del pedido (en este orden)
| Código | Texto en pantalla (`EstadoBadge`, `PasosEstadoPedido`) |
|---|---|
| `pendiente_pago` | Pendiente de pago |
| `pagado` | Pagado |
| `en_preparacion` | En preparación |
| `enviado` | Enviado |
| `entregado` | Entregado |
| `cancelado` | Cancelado |

Cambios permitidos: cada estado pasa solo al siguiente, y cualquiera antes de `enviado` puede pasar a `cancelado` (el stock vuelve). Si no, el back responde `409`.

Pago simulado: con `tarjeta` o `billetera` el pedido nace `pagado`; con `transferencia` nace `pendiente_pago`.

### Talles
`XS`, `S`, `M`, `L`, `XL`, y `Único` (accesorios, como en `datos/catalogo.js`). La clave de una variante es `"Color|Talle"`, por ejemplo `"Arena|XS"` (como `claveVariante` en `utils/formato.js`).

---

## 2. Formato de errores

Siempre igual, para que el front muestre `mensaje` en un `Aviso` o `Notificacion`:

```json
{ "error": "STOCK_INSUFICIENTE", "mensaje": "Queda 1 unidad de Vestido Lino (Arena, M)", "campos": { "cantidad": "Máximo 1" } }
```

| HTTP | Cuándo |
|---|---|
| 400 | Datos inválidos (`campos` dice cuál) |
| 401 | Sin token o token vencido |
| 403 | El rol no alcanza |
| 404 | No existe |
| 409 | Conflicto: sin stock, email ya registrado, cambio de estado no permitido |
| 429 | Demasiados intentos de login (10 cada 15 minutos) |
| 500 | Error del servidor |

---

## 3. Objetos

### Producto en listado (lo que usa `TarjetaProducto`)
```json
{
  "id": 12,
  "slug": "vestido-midi-de-lino",
  "nombre": "Vestido midi de lino",
  "precio": 189000,
  "precioOferta": 151200,
  "imagen": "https://.../vestido-1.jpg",
  "nuevo": true,
  "ultimasUnidades": false,
  "sinStock": false
}
```
`precioOferta` es `null` si no hay oferta. `ultimasUnidades` = stock total ≤ 3. `sinStock` = stock total 0.

### Producto en detalle
Todo lo anterior, más:
```json
{
  "descripcion": "Vestido midi de lino con lazo en la cintura.",
  "categoria": { "id": 2, "slug": "vestidos", "nombre": "Vestidos" },
  "imagenes": ["/img/productos/vestidos/vestido-lucca/chocolate-1.jpg", "..."],
  "fotos": { "Chocolate": ["/img/productos/.../chocolate-1.jpg", "..."], "Arena": ["/img/productos/.../arena-1.jpg", "..."] },
  "colores": [{ "nombre": "Arena", "hex": "#D8C8B0" }, { "nombre": "Negro", "hex": "#1A1A1A" }],
  "talles": ["XS", "S", "M", "L"],
  "stock": { "Arena|XS": 3, "Arena|S": 0, "Negro|M": 5 },
  "detalles": [
    { "titulo": "Composición", "texto": "100% lino" },
    { "titulo": "Cuidados", "texto": "Lavar a mano" }
  ],
  "relacionados": [ /* productos en formato listado, máx. 4 */ ]
}
```
Las combinaciones que no aparecen en `stock` valen 0. `fotos` trae las fotos de cada color (igual que `datos/fotos.js`) e `imagenes` son las del color principal (el primero). Las URLs de las fotos son rutas de `public/` del front (`/img/productos/...`).

### Ítem de la bolsa (lo que usa `ItemBolsa`)
```json
{ "id": "12|Arena|M", "productoId": 12, "nombre": "Vestido midi de lino", "color": "Arena", "talle": "M",
  "precio": 189000, "precioOferta": 151200, "cantidad": 1, "stock": 3, "imagen": "https://..." }
```
La bolsa vive en el front (`CarritoContext` + `localStorage`). El back solo la **valida** al crear el pedido.

### Pedido
```json
{
  "id": 1043,
  "numero": "1043",
  "fecha": "2026-12-12T10:30:00Z",
  "estado": "pagado",
  "usuarioId": 5,
  "cliente": { "id": 5, "nombre": "Camila Méndez", "email": "camila@ejemplo.com", "telefono": "381..." },
  "items": [
    { "productoId": 12, "nombre": "Vestido midi de lino", "color": "Arena", "talle": "M",
      "precioUnitario": 151200, "cantidad": 1, "imagen": "https://..." }
  ],
  "envio": { "tipo": "domicilio", "costo": 6000, "direccion": { "calle": "Av. Siempreviva 742", "ciudad": "Tucumán", "provincia": "Tucumán", "cp": "4000" } },
  "pago": { "metodo": "tarjeta", "estado": "aprobado" },
  "cupon": "HIBIA10",
  "subtotal": 151200,
  "descuento": 22680,
  "total": 135020,
  "historial": [
    { "estado": "pendiente_pago", "fecha": "2026-12-12T10:30:00Z" },
    { "estado": "pagado", "fecha": "2026-12-12T10:31:00Z" }
  ]
}
```
`envio.tipo`: `domicilio` ($6.000) \| `sucursal` (sucursal del correo, $3.500) \| `retiro` (en el local, gratis). Domicilio y sucursal son gratis desde $250.000 (subtotal menos el cupón). Domicilio y sucursal llevan `direccion`; retiro puede llevar `local` (el nombre del local). `pago.metodo`: `tarjeta` \| `billetera` \| `transferencia`. El pago es **simulado** en el MVP.

### Usuario
```json
{ "id": 5, "nombre": "Camila Méndez", "email": "camila@ejemplo.com", "telefono": "381...", "dni": "30123456", "foto": null, "rol": "cliente" }
```
`foto`: la foto de perfil como data URL (`data:image/jpeg;base64,...`) o `null`.

---

## 4. Rutas públicas y de cliente

### Autenticación
| | Ruta | Recibe | Devuelve |
|---|---|---|---|
| [MVP] | `POST /auth/registro` | `{ nombre, email, password }` | `201 { token, usuario }` · `409` si el email ya existe |
| [MVP] | `POST /auth/login` | `{ email, password }` | `{ token, usuario }` · `401` si está mal |
| [MVP] | `GET /auth/yo` 🔒 | — | `{ usuario }` (para recuperar la sesión al recargar) |
| | `POST /auth/recuperar` | `{ email }` | `204` siempre (no revela si el email existe) |

### Catálogo
| | Ruta | Recibe | Devuelve |
|---|---|---|---|
| [MVP] | `GET /productos` | query: `categoria`, `talle`, `color`, `precioMin`, `precioMax`, `q` (búsqueda), `orden` (`nuevos` \| `precio_asc` \| `precio_desc`), `pagina` (desde 1), `porPagina` (default 12) | `{ productos: [listado], total, pagina, paginas }` |
| [MVP] | `GET /productos/:slug` | — | producto en detalle · `404` |
| [MVP] | `GET /categorias` | — | `[{ id, slug, nombre, imagen, padreId, activo }]` (todas; el menú muestra solo las `activo`) |
| | `GET /inicio` | — | `{ banners: [{ imagen, titulo, texto, link }], destacados: [listado], novedades: [listado] }` |

`talle` y `color` aceptan varios separados por coma: `?talle=S,M&color=Negro`.

`categoria`: el slug de la categoría (`vestidos`, `pantalones`...) o de la subcategoría, que es `<categoría>-<sub>`: la URL `/vestidos/midi` del front es `?categoria=vestidos-midi`. También acepta `novedades`, `sale`, `mas-vendidos` y `mujer` (toda la ropa junta, sin accesorios ni repetidos). Un producto puede estar en varias (Pantalón Corvus sale en `sastreria`, `sastreria-pantalones` y `pantalones`).

### Compra
| | Ruta | Recibe | Devuelve |
|---|---|---|---|
| [MVP] | `POST /cupones/validar` | `{ codigo, subtotal }` | `{ codigo, tipo: "porcentaje" \| "monto", valor, descuento }` · `404` si no existe o venció · `409` si el subtotal no llega al mínimo |
| [MVP] | `POST /envios/cotizar` | `{ cp, subtotal }` | `{ domicilio: 6000, sucursal: 3500, retiro: 0 }` (domicilio y sucursal = 0 desde $250.000; `subtotal` con el cupón ya restado) |
| [MVP] | `POST /pedidos` (🔒 opcional) | `{ items: [{ productoId, color, talle, cantidad }], envio, pago: { metodo }, cupon, contacto: { nombre, email, telefono, dni } }` | `201 { pedido }` · `409` si falta stock |

El back **recalcula todo** (precios, descuento, envío, total) y descuenta el stock en una transacción. Nunca confía en los precios que manda el front. Si no hay token, es compra de invitado y se guarda con `contacto`. Si hay token y viene `contacto.dni`, queda guardado en la cuenta.

### Mi cuenta 🔒
| | Ruta | Recibe | Devuelve |
|---|---|---|---|
| [MVP] | `GET /cuenta/pedidos` | — | `[pedido]` (sin `historial`) |
| | `GET /cuenta/pedidos/:id` | — | pedido · `404` si no es suyo |
| | `PUT /cuenta` | `{ nombre, telefono, dni }` (`dni` opcional: si no viene queda el que estaba, `""` lo borra; 7 u 8 números, acepta puntos) | `{ usuario }` |
| | `PUT /cuenta/foto` | `{ foto }` (data URL JPG/PNG/WEBP, máx. ~200 KB; el front la achica a 160 px) | `{ usuario }` |
| | `DELETE /cuenta/foto` | — | `{ usuario }` (con `foto: null`) |
| | `GET /cuenta/favoritos` · `POST /cuenta/favoritos/:productoId` · `DELETE /cuenta/favoritos/:productoId` | — | `[listado]` · `204` · `204` |

### Formularios
| | Ruta | Recibe | Devuelve |
|---|---|---|---|
| | `POST /contacto` | `{ nombre, email, mensaje }` | `204` |
| | `POST /newsletter` | `{ email }` | `204` |
| | `POST /arrepentimiento` | `{ numeroPedido, email, motivo }` | `201 { numero }` |

---

## 5. Rutas de admin 🔒admin

| | Ruta | Recibe | Devuelve |
|---|---|---|---|
| [MVP] | `GET /admin/dashboard` | — | `{ ventasHoy, ventasMes, pedidosPendientes, ticketPromedio, ventasPorDia: [{ fecha, total }], stockBajo: [{ productoId, nombre, color, talle, stock }] }` |
| [MVP] | `GET /admin/productos` | query: `q`, `categoria`, `activo`, `pagina` | `{ productos: [listado + { activo, stockTotal, categoria }], total, pagina, paginas }` |
| [MVP] | `GET /admin/productos/:id` | — | producto en detalle + `activo` |
| [MVP] | `POST /admin/productos` | `{ nombre, descripcion, categoriaId, precio, precioOferta, colores, talles, stock, imagenes, detalles, activo }` | `201 { producto }` (el back arma el `slug` desde el nombre; al editar, el `slug` no cambia). Cada foto de `imagenes` puede ser `{ url, color }` (solo en ese color) o la URL sola / `color: null` (va en todos los colores) |
| [MVP] | `PUT /admin/productos/:id` | igual que POST | `{ producto }` |
| [MVP] | `PATCH /admin/productos/:id/activo` | `{ activo }` | `{ producto }` |
| | `POST /admin/imagenes` | `multipart/form-data`, campo `imagen` (jpg/png/webp, máx. 2 MB) | `201 { url }` |
| [MVP] | `GET /admin/pedidos` | query: `estado`, `q`, `desde`, `hasta` (AAAA-MM-DD, los dos incluidos, día de Argentina; `400` si `hasta` es antes de `desde`), `pagina`, `porPagina` | `{ pedidos, total, pagina, paginas }` |
| [MVP] | `GET /admin/pedidos/:id` | — | pedido completo |
| [MVP] | `PATCH /admin/pedidos/:id/estado` | `{ estado, nota }` | `{ pedido }` · `409` si el cambio no está permitido |
| | `PATCH /admin/categorias/:clave/activo` | `{ activo }` (`:clave` = id o slug, ej: `accesorios-gorras`) | `{ categoria }` |
| | `POST/PUT/DELETE /admin/categorias[/:id]` | `{ nombre, padreId, imagen }` | `{ categoria }` · `204` |
| | `GET /admin/clientes` · `GET /admin/clientes/:id` | `q`, `pagina` | `{ clientes: [usuario + { pedidos, totalGastado }] }` · cliente + `pedidos` |
| | `GET/POST/PUT/DELETE /admin/cupones[/:id]` | `{ codigo, tipo, valor, limite, vence, activo }` | `[cupon]` · `{ cupon }` · `204` |
| | `PATCH /admin/usuarios/:id/rol` (solo `duena`) | `{ rol }` | `{ usuario }` |
| | `GET /admin/devoluciones` · `PATCH /admin/devoluciones/:id` | `{ estado: "aprobada" \| "rechazada" }` | `[devolucion]` · `{ devolucion }` |

---

## 6. Datos de prueba (seed)

El seed **se genera desde el catálogo del front** (`tienda-ropa/src/datos/catalogo.js` y `fotos.js`) con `npm run db:generar`, así la base tiene los mismos productos, fotos, colores, talles y stock. Si se agregan productos en el front, se vuelve a generar y se carga con `npm run db:init`.

- Los 45 productos del front, en 7 categorías y 17 subcategorías, con sus fotos reales.
- Usuarios: `admin@tienda.com` / `admin123` (`duena`), `sofia@hibia.com.ar` / `admin123` (`admin`), `tomas@hibia.com.ar` / `vendedora123` (`vendedora`), `cliente@tienda.com` / `cliente123` (`cliente`). Los mismos de `datos/usuarios.js`.
- Cupones: `HIBIA10` (10%), `VERANO20` (20% desde $150.000) e `INVIERNO20` (vencido, para probar el error).
- 5 pedidos en distintos estados, para que el admin tenga algo que mostrar.
