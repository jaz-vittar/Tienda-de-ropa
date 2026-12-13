# Front — Hibia

La tienda online y el panel de administración de **Hibia**, en **React 19 + Vite**. Los datos vienen de la API del back (ver [docs/contrato-api.md](../docs/contrato-api.md)).

- Tienda publicada: <https://tienda-de-ropa-hibia.vercel.app>
- Cuentas y cupones de prueba: [docs/cuentas-de-prueba.md](../docs/cuentas-de-prueba.md)

## Correrlo en tu compu

```bash
cd tienda-ropa
npm install
npm run dev               # abre en http://localhost:5173
```

Por defecto usa la API publicada en Render (la primera vez en el día tarda ~1 minuto en despertar). Para usar el back corriendo en tu compu, creá un archivo `.env.local` con:

```
VITE_API_URL=http://localhost:3000/api
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (se actualiza solo al guardar) |
| `npm run build` | Arma la versión para publicar en `dist/` |
| `npm run preview` | Muestra el build como quedaría publicado |
| `npm run lint` | Revisa el código con ESLint |

## Tecnologías

- **React 19** con React Compiler, **Vite** y **React Router 7**
- **React Bootstrap** para algunos componentes (modales, paneles laterales, acordeones, desplegables y avisos), con estilos propios en `src/styles/`
- Sin librerías de estado: la sesión, la bolsa y los favoritos son contextos de React

## Carpetas

```
src/
├── api/          llamadas a la API: cliente HTTP, useApi y una función por ruta
├── components/   tienda/ (Header, TarjetaProducto, Galeria…), admin/ (tablas, métricas…) y ui/ (botones, campos, avisos)
├── context/      SesionProvider, BolsaProvider y FavoritosProvider
├── hooks/        useSesion, useBolsa, useFavoritos
├── datos/        catálogo de productos y datos de ejemplo de las secciones del panel que no tienen API
├── layouts/      LayoutTienda y LayoutAdmin
├── pages/        tienda/ (y tienda/cuenta/ para Mi cuenta) y admin/
├── styles/       CSS por sección (general, tienda, páginas, admin, ui)
└── utils/        formato de precios, permisos por rol, adaptadores de pedidos
public/
└── img/          logo, fotos de campaña y fotos de productos por categoría
```

## Cómo está armado

- **Rutas** en `src/App.jsx`. Todo lo de `/admin` y `/cuenta` pasa por `RutaProtegida`, que revisa la sesión y el rol (`src/utils/permisos.js`).
- **Un solo login** (`/login`) para clientes y equipo: según el rol, lleva a la tienda o al panel.
- **Datos de la API** con `useApi(() => catalogo.producto(slug), [slug])`, que devuelve `{ datos, cargando, error, recargar }`. Mientras carga se ven tarjetas grises; si falla, un aviso con "Reintentar".
- **La bolsa** se guarda en el navegador (`localStorage`). El total que vale es el que calcula el back al crear el pedido.
- **Fotos de productos** en `public/img/productos/<categoría>/<producto>/<color>-<n>.jpg`. Cómo agregar productos nuevos: [docs/lista-de-imagenes.md](../docs/lista-de-imagenes.md).

## Publicar en Vercel

- **Root Directory:** `tienda-ropa` · **Framework:** Vite. No hace falta ninguna variable de entorno.
- `vercel.json` hace que todas las rutas abran `index.html`, para que funcione recargar cualquier página.
- Cada push a `main` se publica solo. Si cambia la URL, hay que agregarla en `CORS_ORIGIN` del back (Render).
