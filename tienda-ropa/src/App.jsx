import { Routes, Route, Navigate } from 'react-router-dom'
import LayoutTienda from './layouts/LayoutTienda'
import Inicio from './pages/tienda/Inicio'
import Login from './pages/tienda/Login'
import MiCuenta from './pages/tienda/cuenta/MiCuenta'
import MisPedidos from './pages/tienda/cuenta/MisPedidos'
import DetallePedido from './pages/tienda/cuenta/DetallePedido'
import MisDatos from './pages/tienda/cuenta/MisDatos'
import Direcciones from './pages/tienda/cuenta/Direcciones'
import Favoritos from './pages/tienda/cuenta/Favoritos'

function App() {
  return (
    <Routes>
      {/* Páginas con header, newsletter y footer de la tienda */}
      <Route element={<LayoutTienda />}>
        <Route index element={<Inicio />} />

        {/* Mi cuenta: /cuenta abre directo en Mis pedidos */}
        <Route path="cuenta" element={<MiCuenta />}>
          <Route index element={<Navigate to="pedidos" replace />} />
          <Route path="pedidos" element={<MisPedidos />} />
          <Route path="pedidos/:numero" element={<DetallePedido />} />
          <Route path="datos" element={<MisDatos />} />
          <Route path="direcciones" element={<Direcciones />} />
          <Route path="favoritos" element={<Favoritos />} />
        </Route>
      </Route>

      {/* Login único para clientes y equipo (tiene su propio header) */}
      <Route path="/ingresar" element={<Login />} />
    </Routes>
  )
}

export default App
