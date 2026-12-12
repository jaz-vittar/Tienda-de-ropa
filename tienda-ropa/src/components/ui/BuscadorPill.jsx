import Icono from './Icono';
import '../../styles/ui/formularios.css';

// Buscador redondeado (panel, menú mobile, clientes, pedidos).
// Funciona controlado (valor + onCambiar) o suelto (solo onBuscar).
export default function BuscadorPill({ placeholder = 'Buscar', etiqueta, valor, onCambiar, onBuscar, className = '' }) {
    const enviar = (e) => {
        e.preventDefault();
        onBuscar?.(valor ?? new FormData(e.currentTarget).get('q'));
    };

    return (
        <form role="search" className={`buscador-pill ${className}`} onSubmit={enviar}>
            <Icono nombre="buscar" tamanio={17} />
            <input
                type="search"
                name="q"
                placeholder={placeholder}
                aria-label={etiqueta ?? placeholder}
                {...(valor !== undefined && { value: valor, onChange: (e) => onCambiar?.(e.target.value) })}
            />
        </form>
    );
}
