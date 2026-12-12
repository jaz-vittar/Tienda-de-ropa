import { useState } from 'react';
import { Link } from 'react-router-dom';
import Pestanias from '../ui/Pestanias';
import FormIngreso from './FormIngreso';
import FormRegistro from './FormRegistro';
import FormRecuperar from './FormRecuperar';
import '../../styles/tienda/login-registro.css';

const pieLegal = <>Al continuar aceptás los <Link to="/legales/terminos">términos y condiciones</Link>.</>;

// Tarjeta con pestañas Ingresar / Crear cuenta.
// modo: 'ingresar' | 'registro' | 'recuperar' ("Olvidé mi contraseña", dentro de la pestaña Ingresar)
// onCambiarModo(modo): avisa cuando se cambia de pestaña (ej: para limpiar el error)
export default function PanelAcceso({ modoInicial = 'ingresar', onIngresar, onRegistrar, onRecuperar, onCambiarModo, error, cargando }) {
    const [modo, setModo] = useState(modoInicial);
    const cambiarModo = (nuevo) => {
        setModo(nuevo);
        onCambiarModo?.(nuevo);
    };

    let formulario;
    if (modo === 'registro') {
        formulario = <FormRegistro onRegistrar={onRegistrar} error={error} cargando={cargando} pie={pieLegal} />;
    } else if (modo === 'recuperar') {
        formulario = <FormRecuperar onEnviar={onRecuperar} onVolver={() => cambiarModo('ingresar')} pie={pieLegal} />;
    } else {
        formulario = <FormIngreso onIngresar={onIngresar} onOlvide={() => cambiarModo('recuperar')} error={error} cargando={cargando} pie={pieLegal} />;
    }

    return (
        <div className="panel-acceso">
            <Pestanias
                variante="segmento"
                etiqueta="Ingresar o crear cuenta"
                opciones={[{ valor: 'ingresar', texto: 'Ingresar' }, { valor: 'registro', texto: 'Crear cuenta' }]}
                valor={modo === 'recuperar' ? 'ingresar' : modo}
                onCambiar={cambiarModo}
            />
            {formulario}
        </div>
    );
}
