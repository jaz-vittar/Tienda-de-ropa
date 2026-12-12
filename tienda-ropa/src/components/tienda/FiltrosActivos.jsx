import Icono from '../ui/Icono';
import '../../styles/tienda/listado-productos.css';

// Chips azules con cruz: "Talle M ×", "Lino ×"   filtros: [{ id, texto }]
export default function FiltrosActivos({ filtros, onQuitar, onLimpiar }) {
    if (!filtros.length) return null;

    return (
        <div className="filtros-activos">
            {filtros.map((filtro) => (
                <button key={filtro.id} type="button" className="chip chip--activo" onClick={() => onQuitar(filtro)} aria-label={`Quitar filtro ${filtro.texto}`}>
                    {filtro.texto}
                    <Icono nombre="cerrar" tamanio={12} />
                </button>
            ))}
            {onLimpiar && filtros.length > 1 && (
                <button type="button" className="link-texto link-subrayado" onClick={onLimpiar}>Limpiar todo</button>
            )}
        </div>
    );
}
