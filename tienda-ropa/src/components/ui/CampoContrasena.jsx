import { useId, useState } from 'react';
import Icono from './Icono';
import '../../styles/ui/formularios.css';

export default function CampoContrasena({ etiqueta = 'Contraseña', error, ...resto }) {
    const id = useId();
    const [visible, setVisible] = useState(false);

    return (
        <div className="campo">
            <label htmlFor={id} className="campo__etiqueta etiqueta">{etiqueta}</label>
            <div className="campo__contrasena">
                <input
                    id={id}
                    type={visible ? 'text' : 'password'}
                    className={`input ${error ? 'input--error' : ''}`}
                    aria-invalid={error ? true : undefined}
                    {...resto}
                />
                <button
                    type="button"
                    className="campo__ver"
                    onClick={() => setVisible((v) => !v)}
                    aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    aria-pressed={visible}
                >
                    <Icono nombre={visible ? 'ojoTachado' : 'ojo'} />
                </button>
            </div>
            {error && <p className="campo__error">{error}</p>}
        </div>
    );
}
