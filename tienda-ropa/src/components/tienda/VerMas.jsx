import '../../styles/tienda/listado-productos.css';

// "12 de 41" + barrita + botón Ver más
export default function VerMas({ mostrados, total, onVerMas, cargando = false }) {
    const progreso = total ? mostrados / total : 0;

    return (
        <div className="ver-mas">
            <p>{mostrados} de {total}</p>
            <div className="ver-mas__barra" aria-hidden="true">
                <span style={{ transform: `scaleX(${progreso})` }} />
            </div>
            {mostrados < total && (
                <button type="button" className="btn btn--contorno" onClick={onVerMas} disabled={cargando}>
                    {cargando ? 'Cargando…' : 'Ver más'}
                </button>
            )}
        </div>
    );
}
