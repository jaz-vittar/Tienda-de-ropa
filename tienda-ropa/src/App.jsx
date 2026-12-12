import { Routes, Route, Navigate } from 'react-router-dom'
import LayoutTienda from './layouts/LayoutTienda'
import Inicio from './pages/tienda/Inicio'
import Login from './pages/tienda/Login'
import Ayuda from './pages/tienda/Ayuda'
import Arrepentimiento from './pages/tienda/Arrepentimiento'
import EstadosEspeciales from './pages/tienda/EstadosEspeciales'
import NoEncontrada from './pages/tienda/NoEncontrada'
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

        {/* Ayuda: /ayuda, /ayuda/envios (filtra las preguntas) y /contacto (baja al formulario) */}
        <Route path="ayuda/:tema?" element={<Ayuda />} />
        <Route path="contacto" element={<Ayuda />} />
        <Route path="arrepentimiento" element={<Arrepentimiento />} />

        {/* Mi cuenta: /cuenta abre directo en Mis pedidos */}
        <Route path="cuenta" element={<MiCuenta />}>
          <Route index element={<Navigate to="pedidos" replace />} />
          <Route path="pedidos" element={<MisPedidos />} />
          <Route path="pedidos/:numero" element={<DetallePedido />} />
          <Route path="datos" element={<MisDatos />} />
          <Route path="direcciones" element={<Direcciones />} />
          <Route path="favoritos" element={<Favoritos />} />
        </Route>

        {/* Pantallas especiales juntas: 404, estados vacíos y avisos */}
        <Route path="estados" element={<EstadosEspeciales />} />

        {/* 404: cualquier URL que no existe (siempre al final) */}
        <Route path="*" element={<NoEncontrada />} />
      </Route>

      {/* Login único para clientes y equipo (tiene su propio header) */}
      <Route path="/ingresar" element={<Login />} />
    </Routes>
  )
}

export default App
