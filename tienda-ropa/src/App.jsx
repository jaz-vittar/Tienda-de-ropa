import { Routes, Route, Navigate } from 'react-router-dom'
import BolsaProvider from './context/BolsaProvider'
import LayoutTienda from './layouts/LayoutTienda'
import Inicio from './pages/tienda/Inicio'
import Login from './pages/tienda/Login'
import Ayuda from './pages/tienda/Ayuda'
import Arrepentimiento from './pages/tienda/Arrepentimiento'
import EstadosEspeciales from './pages/tienda/EstadosEspeciales'
import Buscar from './pages/tienda/Buscar'
import NoEncontrada from './pages/tienda/NoEncontrada'
import Listado from './pages/tienda/Listado'
import Producto from './pages/tienda/Producto'
import Bolsa from './pages/tienda/Bolsa'
import Checkout from './pages/tienda/Checkout'
import Legales from './pages/tienda/Legales'
import Historia from './pages/tienda/Historia'
import LayoutAdmin from './layouts/LayoutAdmin'
import Dashboard from './pages/admin/Dashboard'
import NoEncontradaAdmin from './pages/admin/NoEncontradaAdmin'
import Productos from './pages/admin/Productos'
import EditarProducto from './pages/admin/EditarProducto'
import Categorias from './pages/admin/Categorias'
import Pedidos from './pages/admin/Pedidos'
import DetallePedidoAdmin from './pages/admin/DetallePedidoAdmin'
import Clientes from './pages/admin/Clientes'
import Cupones from './pages/admin/Cupones'
import Devoluciones from './pages/admin/Devoluciones'
import Contenido from './pages/admin/Contenido'
import Configuracion from './pages/admin/Configuracion'
import Usuarios from './pages/admin/Usuarios'
import MiCuenta from './pages/tienda/cuenta/MiCuenta'
import MisPedidos from './pages/tienda/cuenta/MisPedidos'
import DetallePedido from './pages/tienda/cuenta/DetallePedido'
import MisDatos from './pages/tienda/cuenta/MisDatos'
import Direcciones from './pages/tienda/cuenta/Direcciones'
import Favoritos from './pages/tienda/cuenta/Favoritos'

function App() {
  return (
    // La bolsa (carrito) está disponible en todas las páginas con useBolsa()
    <BolsaProvider>
      <Routes>
        {/* Páginas con header, newsletter y footer de la tienda */}
        <Route element={<LayoutTienda />}>
          <Route index element={<Inicio />} />
  
          {/* Ayuda: /ayuda, /ayuda/envios (filtra las preguntas) y /contacto (baja al formulario) */}
          <Route path="ayuda/:tema?" element={<Ayuda />} />
          <Route path="contacto" element={<Ayuda />} />
          <Route path="arrepentimiento" element={<Arrepentimiento />} />

          {/* Legales: /legales/terminos, /legales/privacidad, /legales/cambios, /legales/consumidor */}
          <Route path="legales/:seccion?" element={<Legales />} />
          <Route path="terminos" element={<Navigate to="/legales/terminos" replace />} />
          <Route path="privacidad" element={<Navigate to="/legales/privacidad" replace />} />

          {/* Nuestra historia; /locales abre la misma página en la sección de locales */}
          <Route path="historia" element={<Historia />} />
          <Route path="locales" element={<Historia />} />
  
          {/* Ficha de producto: /producto/vestido-midi-de-lino */}
          <Route path="producto/:slug" element={<Producto />} />
  
          {/* Bolsa completa (la bolsa lateral está en el layout) */}
          <Route path="bolsa" element={<Bolsa />} />

          {/* Checkout en 4 pasos: datos, entrega, pago y confirmación */}
          <Route path="checkout" element={<Checkout />} />

          {/* Resultados de búsqueda: /buscar?q=lino */}
          <Route path="buscar" element={<Buscar />} />
  
          {/* Mi cuenta: /cuenta abre directo en Mis pedidos */}
          <Route path="cuenta" element={<MiCuenta />}>
            <Route index element={<Navigate to="pedidos" replace />} />
            <Route path="pedidos" element={<MisPedidos />} />
            <Route path="pedidos/:numero" element={<DetallePedido />} />
            <Route path="datos" element={<MisDatos />} />
            <Route path="direcciones" element={<Direcciones />} />
            <Route path="favoritos" element={<Favoritos />} />
          </Route>
  
          {/* El corazón del header lleva a los favoritos de la cuenta */}
          <Route path="favoritos" element={<Navigate to="/cuenta/favoritos" replace />} />
  
          {/* Pantallas especiales juntas: 404, estados vacíos y avisos */}
          <Route path="estados" element={<EstadosEspeciales />} />
  
          {/* 404: cualquier URL que no existe (siempre al final) */}
          <Route path="*" element={<NoEncontrada />} />
  
          {/* Listado de categoría: /vestidos, /vestidos/midi, /novedades, /sale...
              (las rutas fijas de arriba tienen prioridad; si no es una categoría muestra el 404) */}
          <Route path=":categoria/:subcategoria?" element={<Listado />} />
        </Route>
  
        {/* Panel de administración (menú lateral y barra propios) */}
        <Route path="/admin" element={<LayoutAdmin />}>
          <Route index element={<Dashboard />} />
          <Route path="productos" element={<Productos />} />
          {/* Editar: /admin/productos/vestido-midi-de-lino  ·  alta: /admin/productos/nuevo */}
          <Route path="productos/:slug" element={<EditarProducto />} />
          <Route path="categorias" element={<Categorias />} />
          <Route path="pedidos" element={<Pedidos />} />
          <Route path="pedidos/:numero" element={<DetallePedidoAdmin />} />
          <Route path="clientes" element={<Clientes />} />
          <Route path="cupones" element={<Cupones />} />
          <Route path="devoluciones" element={<Devoluciones />} />
          <Route path="contenido" element={<Contenido />} />
          <Route path="configuracion" element={<Configuracion />} />
          <Route path="usuarios" element={<Usuarios />} />
          <Route path="*" element={<NoEncontradaAdmin />} />
        </Route>

        {/* Login único para clientes y equipo (tiene su propio header) */}
        <Route path="/ingresar" element={<Login />} />
        <Route path="/recuperar-contrasena" element={<Navigate to="/ingresar?modo=recuperar" replace />} />
      </Routes>
    </BolsaProvider>
  )
}

export default App
