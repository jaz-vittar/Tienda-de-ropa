import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import PanelBusqueda from './PanelBusqueda';
import ImagenProducto from '../ui/ImagenProducto';
import Icono from '../ui/Icono';
import { catalogo, useApi } from '../../api';
import { useDemorado } from '../../hooks/useDemorado';
import { formatoPrecio, paraBuscar } from '../../utils/formato';
import '../../styles/tienda/buscador.css';

const cuantos = 6; // productos que se muestran mientras se escribe

// El buscador que baja desde arriba al tocar la lupa del header.
// Mientras se escribe muestra los primeros resultados; Enter (o "Ver los N resultados") abre /buscar.
export default function BuscadorDesplegable({ abierto, onCerrar, onBuscar, populares, recientes }) {
    const [valor, setValor] = useState('');
    const q = useDemorado(valor.trim());

    const busqueda = useApi(() => (q ? catalogo.productos({ q: paraBuscar(q), porPagina: cuantos }) : Promise.resolve(null)), [q]);
    const resultados = busqueda.datos?.productos ?? [];
    const total = busqueda.datos?.total ?? 0;

    const buscar = (texto) => {
        if (!texto?.trim()) return;
        onBuscar?.(texto.trim());
        onCerrar();
    };

    return (
        <Offcanvas show={abierto} onHide={onCerrar} placement="top" className="buscador-desplegable" aria-label="Buscador">
            <PanelBusqueda
                valor={valor}
                onCambiar={setValor}
                onBuscar={buscar}
                onCerrar={onCerrar}
                populares={valor.trim() ? [] : populares}
                recientes={valor.trim() ? [] : recientes}
                autoFocus
            >
                {valor.trim() && (
                    <div className="resultados-rapidos" aria-live="polite">
                        {busqueda.error ? (
                            <p className="resultados-rapidos__mensaje">No pudimos buscar. Probá de nuevo.</p>
                        ) : !q || !busqueda.datos ? (
                            <p className="resultados-rapidos__mensaje">Buscando…</p>
                        ) : resultados.length === 0 ? (
                            <p className="resultados-rapidos__mensaje">No encontramos nada con &quot;{q}&quot;. Probá con otra palabra.</p>
                        ) : (
                            <>
                                <ul className="resultados-rapidos__lista">
                                    {resultados.map((p) => (
                                        <li key={p.slug}>
                                            <Link to={`/producto/${p.slug}`} className="resultados-rapidos__item" onClick={onCerrar}>
                                                <ImagenProducto src={p.imagen} />
                                                <span className="resultados-rapidos__nombre">{p.nombre}</span>
                                                <span className="resultados-rapidos__precio">{formatoPrecio(p.precioOferta ?? p.precio)}</span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                                <button type="button" className="link-texto link-subrayado resultados-rapidos__todos" onClick={() => buscar(q)}>
                                    {total > resultados.length ? `Ver los ${total} resultados` : 'Ver en la página de resultados'}
                                    <Icono nombre="flechaDer" tamanio={16} />
                                </button>
                            </>
                        )}
                    </div>
                )}
            </PanelBusqueda>
        </Offcanvas>
    );
}
