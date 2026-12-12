import './Formularios.css';

// Checkbox con texto: "Recordarme", "Quiero recibir novedades"...
export default function Casilla({ etiqueta, className = '', ...resto }) {
    return (
        <label className={`casilla ${className}`}>
            <input type="checkbox" {...resto} />
            <span>{etiqueta}</span>
        </label>
    );
}
