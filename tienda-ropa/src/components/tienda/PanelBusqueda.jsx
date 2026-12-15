import Icono from '../ui/Icono';
import '../../styles/tienda/buscador.css';

// Buscador grande con búsquedas populares y recientes.
// Se usa suelto en la página de resultados o adentro de BuscadorDesplegable.
// children: lo que va debajo del buscador (ej: los resultados mientras se escribe)
export default function PanelBusqueda({ valor, onCambiar, onBuscar, onCerrar, populares = [], recientes = [], autoFocus = false, children }) {
    const buscar = (texto) => {
        onCambiar(texto);
        onBuscar?.(texto);
    };

    return (
        <section className="panel-busqueda">
            <div className="panel-busqueda__contenido">
                <form role="search" className="panel-busqueda__form" onSubmit={(e) => { e.preventDefault(); onBuscar?.(valor); }}>
                    <Icono nombre="buscar" tamanio={26} className="panel-busqueda__lupa" />
                    <input
                        type="search"
                        className="panel-busqueda__input"
                        placeholder="¿Qué estás buscando?"
                        aria-label="Buscar productos"
                        value={valor}
                        onChange={(e) => onCambiar(e.target.value)}
                        autoFocus={autoFocus}
                    />
                    {(valor || onCerrar) && (
                        <button
                            type="button"
                            className="icono"
                            onClick={() => (valor ? onCambiar('') : onCerrar())}
                            aria-label={valor ? 'Borrar búsqueda' : 'Cerrar buscador'}
                        >
                            <Icono nombre="cerrar" />
                        </button>
                    )}
                </form>

                {children}

                {(populares.length > 0 || recientes.length > 0) && (
                    <div className="panel-busqueda__sugerencias">
                        {populares.length > 0 && (
                            <div>
                                <p className="etiqueta panel-busqueda__subtitulo">Búsquedas populares</p>
                                <div className="panel-busqueda__chips">
                                    {populares.map((p) => (
                                        <button key={p} type="button" className="chip" onClick={() => buscar(p)}>{p}</button>
                                    ))}
                                </div>
                            </div>
                        )}
                        {recientes.length > 0 && (
                            <div>
                                <p className="etiqueta panel-busqueda__subtitulo">Recientes</p>
                                <ul className="panel-busqueda__recientes">
                                    {recientes.map((r) => (
                                        <li key={r}>
                                            <button type="button" onClick={() => buscar(r)}>
                                                <Icono nombre="devolucion" tamanio={14} />
                                                {r}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}
