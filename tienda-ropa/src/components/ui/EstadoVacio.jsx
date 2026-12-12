import Icono from './Icono';
import '../../styles/ui/estado-vacio.css';

// Bolsa vacía, sin resultados, 404, pago rechazado...
// tono 'error' = fondo rosado. codigo = número grande (404) en lugar del ícono.
export default function EstadoVacio({ icono, codigo, titulo, texto, tono = 'normal', grande = false, children }) {
    return (
        <div className={`estado-vacio estado-vacio--${tono} ${grande ? 'estado-vacio--grande' : ''}`}>
            {codigo
                ? <p className="estado-vacio__codigo">{codigo}</p>
                : icono && <span className="estado-vacio__icono"><Icono nombre={icono} tamanio={26} /></span>}
            <h3 className="estado-vacio__titulo">{titulo}</h3>
            {texto && <p className="estado-vacio__texto">{texto}</p>}
            {children && <div className="estado-vacio__acciones">{children}</div>}
        </div>
    );
}
