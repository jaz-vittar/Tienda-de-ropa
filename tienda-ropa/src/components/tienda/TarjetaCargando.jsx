import EstadoVacio from '../ui/EstadoVacio';
import '../../styles/tienda/tarjeta-producto.css';

// Lugar de una tarjeta mientras llegan los productos de la API (foto y textos en gris)
export default function TarjetaCargando() {
    return (
        <div className="tarjeta-producto tarjeta-cargando" aria-hidden="true">
            <div className="tarjeta-cargando__foto" />
            <div className="tarjeta-cargando__linea" />
            <div className="tarjeta-cargando__linea tarjeta-cargando__linea--corta" />
        </div>
    );
}

// Varias tarjetas en gris (para grillas y carruseles)
export function TarjetasCargando({ cantidad = 4 }) {
    return Array.from({ length: cantidad }, (_, i) => <TarjetaCargando key={i} />);
}

// Cuando la API no responde: el mensaje del error y un botón para probar de nuevo
export function ErrorCarga({ error, onReintentar, titulo = 'No pudimos cargar los productos' }) {
    return (
        <EstadoVacio icono="cambio" titulo={titulo} texto={error?.mensaje ?? 'Probá de nuevo en un rato.'}>
            {onReintentar && <button type="button" className="btn btn--contorno" onClick={onReintentar}>Reintentar</button>}
        </EstadoVacio>
    );
}
