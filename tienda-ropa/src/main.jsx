import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
// Bootstrap primero, así nuestros estilos le ganan
import 'bootstrap/dist/css/bootstrap.min.css'
import './styles/general.css'
import './styles/animaciones.css'
import './styles/extras.css'
import './styles/ajustes-bootstrap.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
