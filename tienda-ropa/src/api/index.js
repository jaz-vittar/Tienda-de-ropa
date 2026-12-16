// Una función por ruta de la API (docs/contrato-api.md). Uso:
//   import { catalogo } from '../api';
//   const { productos, total, paginas } = await catalogo.productos({ categoria: 'vestidos', pagina: 2 });
// Todas devuelven lo mismo que dice el contrato y, si sale mal, tiran un ErrorApi (ver cliente.js).
import { pedir } from './cliente';

export { BASE, CLAVE_SESION, ErrorApi, EVENTO_SESION_VENCIDA } from './cliente';
export { ESTADOS, ESTADOS_PEDIDO, textoEstado, siguienteEstado, puedeCancelar } from './estados';
export { useApi } from './useApi';
export { vistaPedido, fechaHora, diaLocal, textoPago, textoEnvio } from './vistaPedido';

// La subcategoría de la URL (/vestidos/midi) en la API es "vestidos-midi"
export const slugCategoria = (categoria, subcategoria) => (subcategoria ? `${categoria}-${subcategoria}` : categoria);

export const auth = {
    // → { token, usuario } · 401 si el email o la contraseña están mal
    ingresar: (email, password) => pedir('/auth/login', { metodo: 'POST', body: { email, password }, token: null }),
    // → { token, usuario } · 409 EMAIL_REGISTRADO
    registrar: ({ nombre, email, password }) => pedir('/auth/registro', { metodo: 'POST', body: { nombre, email, password }, token: null }),
    // → { usuario } (para revisar la sesión al recargar)
    yo: () => pedir('/auth/yo'),
    recuperar: (email) => pedir('/auth/recuperar', { metodo: 'POST', body: { email }, token: null }),
};

export const catalogo = {
    // filtros: { categoria, talle: ['S','M'], color: ['Negro'], precioMin, precioMax, q, orden, pagina, porPagina }
    // → { productos, total, pagina, paginas }
    // categoria: 'vestidos', 'vestidos-midi', 'novedades', 'sale', 'mas-vendidos' o 'mujer' (toda la ropa)
    productos: (filtros = {}) => pedir('/productos', { query: filtros }),
    // → producto en detalle (con colores, talles, stock, fotos por color y relacionados) · 404
    producto: (slug) => pedir(`/productos/${encodeURIComponent(slug)}`),
    // → [{ id, slug, nombre, imagen, padreId }]
    // → [{ id, slug, nombre, imagen, padreId, activo }] · el menú muestra solo las activas
    categorias: () => pedir('/categorias'),
    // → { banners, destacados, novedades }
    inicio: () => pedir('/inicio'),
};

export const compra = {
    // → { codigo, tipo, valor, descuento } · 404 CUPON_INVALIDO · 409 CUPON_MINIMO
    validarCupon: (codigo, subtotal) => pedir('/cupones/validar', { metodo: 'POST', body: { codigo, subtotal } }),
    // → { domicilio, retiro }
    cotizarEnvio: (cp, subtotal) => pedir('/envios/cotizar', { metodo: 'POST', body: { cp, subtotal } }),
    // datos: { items: [{ productoId, color, talle, cantidad }], envio: { tipo: 'retiro' } o { tipo: 'domicilio', direccion: { calle, ciudad, provincia, cp } },
    //          pago: { metodo: 'tarjeta' | 'transferencia' }, cupon, contacto: { nombre, email, telefono } }
    // → { pedido } · 409 STOCK_INSUFICIENTE · 400 DATOS_INVALIDOS (con campos)
    crearPedido: (datos) => pedir('/pedidos', { metodo: 'POST', body: datos }),
};

export const cuenta = {
    pedidos: () => pedir('/cuenta/pedidos'),
    pedido: (id) => pedir(`/cuenta/pedidos/${id}`),
    // → { usuario }
    // dni es opcional: si no se manda, queda el que estaba ("" lo borra) · → { usuario } con dni
    guardarDatos: ({ nombre, telefono, dni }) => pedir('/cuenta', { metodo: 'PUT', body: { nombre, telefono, dni } }),
    // foto: data URL (JPG/PNG/WEBP, máx. ~200 KB) · → { usuario } con foto (null al borrarla)
    guardarFoto: (foto) => pedir('/cuenta/foto', { metodo: 'PUT', body: { foto } }),
    borrarFoto: () => pedir('/cuenta/foto', { metodo: 'DELETE' }),
    favoritos: () => pedir('/cuenta/favoritos'),
    agregarFavorito: (productoId) => pedir(`/cuenta/favoritos/${productoId}`, { metodo: 'POST' }),
    quitarFavorito: (productoId) => pedir(`/cuenta/favoritos/${productoId}`, { metodo: 'DELETE' }),
};

export const admin = {
    dashboard: () => pedir('/admin/dashboard'),
    // filtros: { q, categoria, activo: true | false, pagina }
    productos: (filtros = {}) => pedir('/admin/productos', { query: filtros }),
    producto: (id) => pedir(`/admin/productos/${id}`),
    // datos: { nombre, descripcion, categoriaId, precio, precioOferta, colores: [{ nombre, hex }], talles, stock: { 'Color|Talle': n }, imagenes, detalles, activo }
    crearProducto: (datos) => pedir('/admin/productos', { metodo: 'POST', body: datos }),
    guardarProducto: (id, datos) => pedir(`/admin/productos/${id}`, { metodo: 'PUT', body: datos }),
    activarProducto: (id, activo) => pedir(`/admin/productos/${id}/activo`, { metodo: 'PATCH', body: { activo } }),
    // clave = id o slug de la categoría (ej: 'accesorios-gorras') · → { categoria }
    activarCategoria: (clave, activo) => pedir(`/admin/categorias/${clave}/activo`, { metodo: 'PATCH', body: { activo } }),
    // filtros: { estado, q, desde, hasta (AAAA-MM-DD, los dos incluidos), pagina, porPagina }
    pedidos: (filtros = {}) => pedir('/admin/pedidos', { query: filtros }),
    pedido: (id) => pedir(`/admin/pedidos/${id}`),
    // → { pedido } · 409 CAMBIO_NO_PERMITIDO
    cambiarEstado: (id, estado, nota) => pedir(`/admin/pedidos/${id}/estado`, { metodo: 'PATCH', body: { estado, nota } }),
    cambiarRol: (usuarioId, rol) => pedir(`/admin/usuarios/${usuarioId}/rol`, { metodo: 'PATCH', body: { rol } }),
};
