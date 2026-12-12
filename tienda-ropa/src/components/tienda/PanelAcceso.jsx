import { useState } from 'react';
import { Link } from 'react-router-dom';
import Pestanias from '../ui/Pestanias';
import FormIngreso from './FormIngreso';
import FormRegistro from './FormRegistro';
import '../../styles/tienda/login-registro.css';

const pieLegal = <>Al continuar aceptás los <Link to="/terminos">términos y condiciones</Link>.</>;

// Tarjeta con pestañas Ingresar / Crear cuenta
// onCambiarModo(modo): avisa cuando se cambia de pestaña (ej: para limpiar el error)
export default function PanelAcceso({ modoInicial = 'ingresar', onIngresar, onRegistrar, onOlvide, onCambiarModo, error, cargando }) {
    const [modo, setModo] = useState(modoInicial);
    const cambiarModo = (nuevo) => {
        setModo(nuevo);
        onCambiarModo?.(nuevo);
    };

    return (
        <div className="panel-acceso">
            <Pestanias
                variante="segmento"
                etiqueta="Ingresar o crear cuenta"
                opciones={[{ valor: 'ingresar', texto: 'Ingresar' }, { valor: 'registro', texto: 'Crear cuenta' }]}
                valor={modo}
                onCambiar={cambiarModo}
            />
            {modo === 'ingresar'
                ? <FormIngreso onIngresar={onIngresar} onOlvide={onOlvide} error={error} cargando={cargando} pie={pieLegal} />
                : <FormRegistro onRegistrar={onRegistrar} error={error} cargando={cargando} pie={pieLegal} />}
        </div>
    );
}
