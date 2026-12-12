import { useId } from 'react';
import Icono from './Icono';
import '../../styles/ui/formularios.css';

// Etiqueta + input / select / textarea + mensaje de error o ayuda.
// opciones (solo select): ['A', 'B'] o [{ valor, texto }]
export default function Campo({ etiqueta, tipo = 'text', error, ayuda, opciones = [], prefijo, className = '', ...resto }) {
    const id = useId();
    const props = {
        id,
        className: `input ${error ? 'input--error' : ''}`,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error || ayuda ? `${id}-nota` : undefined,
        ...resto,
    };

    let control;
    if (tipo === 'textarea') {
        control = <textarea rows={4} {...props} className={`${props.className} campo__area`} />;
    } else if (tipo === 'select') {
        control = (
            <div className="campo__select">
                <select {...props}>
                    {opciones.map((o) => {
                        const op = typeof o === 'string' ? { valor: o, texto: o } : o;
                        return <option key={op.valor} value={op.valor}>{op.texto}</option>;
                    })}
                </select>
                <Icono nombre="chevronAbajo" tamanio={16} className="campo__flecha" />
            </div>
        );
    } else {
        control = <input type={tipo} {...props} />;
    }

    return (
        <div className={`campo ${className}`}>
            {etiqueta && <label htmlFor={id} className="campo__etiqueta etiqueta">{etiqueta}</label>}
            {prefijo ? (
                <div className="campo__con-prefijo">
                    <span className="campo__prefijo">{prefijo}</span>
                    {control}
                </div>
            ) : control}
            {error && <p id={`${id}-nota`} className="campo__error">{error}</p>}
            {ayuda && !error && <p id={`${id}-nota`} className="campo__ayuda">{ayuda}</p>}
        </div>
    );
}
