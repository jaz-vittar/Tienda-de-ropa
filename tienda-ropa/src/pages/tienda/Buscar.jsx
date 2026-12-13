import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import PanelBusqueda from '../../components/tienda/PanelBusqueda';
import TarjetaProducto from '../../components/tienda/TarjetaProducto';
import EstadoVacio from '../../components/ui/EstadoVacio';
import { TarjetasCargando, ErrorCarga } from '../../components/tienda/TarjetaCargando';
import { catalogo, useApi } from '../../api';
import '../../styles/paginas/buscar.css';

// La API busca en el nombre del producto: estas palabras siempre traen resultados
const busquedasPopulares = ['Vestido', 'Blazer', 'Bolso', 'Skort', 'Camisa'];

// "vestidos" -> "vestido", para que el plural también encuentre (la API busca el texto tal cual en el nombre)
const paraBuscar = (texto) => (texto.length > 3 ? texto.replace(/e?s$/i, '') : texto);

// /buscar?q=lino
export default function Buscar() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const textoUrl = params.get('q') ?? '';

    // Lo que está escrito en el buscador. Los resultados se filtran mientras se escribe.
    const [valor, setValor] = useState(textoUrl);
    // Si la URL cambia desde afuera (ej: buscar desde la lupa del header), se copia al buscador
    const [urlAnterior, setUrlAnterior] = useState(textoUrl);
    if (textoUrl !== urlAnterior) {
        setUrlAnterior(textoUrl);
        setValor(textoUrl);
    }

    const [recientes, setRecientes] = useState([]);

    // Cada letra: actualiza el texto y la URL (sin sumar historial ni mover el scroll)
    const escribir = (texto) => {
        setValor(texto);
        setUrlAnterior(texto);
        navigate(texto ? `/buscar?q=${encodeURIComponent(texto)}` : '/buscar', {
            replace: true,
            state: { mantenerScroll: true },
        });
    };

    // Enter o un chip: además queda guardada en "Recientes"
    const buscar = (texto) => {
        const limpio = texto.trim().toLowerCase();
        if (!limpio) return;
        escribir(texto);
        setRecientes((lista) => [limpio, ...lista.filter((r) => r !== limpio)].slice(0, 4));
    };

    const q = valor.trim();

    // Resultados (GET /productos?q=) y sugeridos (los más vendidos), los dos de la API
    const busqueda = useApi(() => (q ? catalogo.productos({ q: paraBuscar(q), porPagina: 24 }) : Promise.resolve(null)), [q]);
    const sugerencias = useApi(() => catalogo.productos({ categoria: 'mas-vendidos', porPagina: 5 }), []);
    const resultados = busqueda.datos?.productos ?? [];
    const total = busqueda.datos?.total ?? 0;
    // Mientras escribe se queda lo anterior; solo se ve "cargando" la primera vez
    const esperando = q && !busqueda.datos && !busqueda.error;

    const grilla = (productos, cargando) => (
        <div className="buscar__grilla">
            {cargando
                ? <TarjetasCargando cantidad={5} />
                : productos.map((producto) => (
                    <TarjetaProducto key={producto.slug} producto={producto} disposicion="apilada" />
                ))}
        </div>
    );
    const sugeridos = () => (sugerencias.error ? null : grilla(sugerencias.datos?.productos ?? [], !sugerencias.datos));

    return (
        <div className="buscar">
            <PanelBusqueda
                valor={valor}
                onCambiar={escribir}
                onBuscar={buscar}
                populares={busquedasPopulares}
                recientes={recientes}
                autoFocus={!textoUrl}
            />

            <div className="buscar__resultados contenedor">
                {!q && (
                    <>
                        <h1 className="buscar__titulo">Lo más buscado</h1>
                        {sugeridos()}
                    </>
                )}

                {esperando && grilla([], true)}

                {q && busqueda.error && <ErrorCarga error={busqueda.error} onReintentar={busqueda.recargar} />}

                {q && resultados.length > 0 && (
                    <>
                        <div className="buscar__encabezado">
                            <h1 className="buscar__titulo">Resultados para “{q}”</h1>
                            <p className="buscar__cantidad" aria-live="polite">
                                {total} {total === 1 ? 'producto' : 'productos'}
                            </p>
                        </div>
                        {grilla(resultados)}
                    </>
                )}

                {q && busqueda.datos && resultados.length === 0 && (
                    <>
                        <EstadoVacio icono="buscar" titulo="Sin resultados" texto={`No encontramos “${q}”. Probá con otra palabra o elegí una búsqueda popular.`}>
                            <Link to="/novedades" className="btn">Ver novedades</Link>
                        </EstadoVacio>
                        <h2 className="buscar__titulo buscar__titulo--sugeridos">Te puede gustar</h2>
                        {sugeridos()}
                    </>
                )}
            </div>
        </div>
    );
}
