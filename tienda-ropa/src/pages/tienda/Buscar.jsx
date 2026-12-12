import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import PanelBusqueda from '../../components/tienda/PanelBusqueda';
import TarjetaProducto from '../../components/tienda/TarjetaProducto';
import EstadoVacio from '../../components/ui/EstadoVacio';
import { normalizar } from '../../utils/formato';
import { productos as catalogo, categorias } from '../../datos/catalogo';
import '../../styles/paginas/buscar.css';

const busquedasPopulares = ['Lino', 'Vestido', 'Blazer', 'Velvet', 'Sandalias'];

// Lo que se muestra antes de buscar o si no hay resultados
const sugeridos = catalogo.filter((p) => ['vestido-midi-velvet', 'blazer-cruzado-marfil', 'sweater-trenzado-crema', 'mono-de-lino-salvia', 'aros-dorados'].includes(p.slug));

// Busca en nombre, categoría, tela y colores.
// Cada palabra buscada tiene que aparecer (sin tildes, y "vestidos" encuentra "vestido")
function buscarProductos(texto) {
    const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
    return catalogo.filter((producto) => {
        const nombresCategorias = producto.categorias.map((c) => categorias[c].titulo).join(' ');
        const contenido = normalizar(`${producto.nombre} ${nombresCategorias} ${producto.tela} ${producto.colores.join(' ')}`);
        return palabras.every((palabra) =>
            contenido.includes(palabra) || (palabra.length > 3 && contenido.includes(palabra.replace(/e?s$/, ''))));
    });
}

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

    const [recientes, setRecientes] = useState(['blazer navy', 'sandalias']);
    const [favoritos, setFavoritos] = useState(() => new Set());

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

    const cambiarFavorito = (producto) => {
        setFavoritos((prev) => {
            const nuevos = new Set(prev);
            if (nuevos.has(producto.slug)) nuevos.delete(producto.slug);
            else nuevos.add(producto.slug);
            return nuevos;
        });
    };

    const resultados = q ? buscarProductos(q) : [];

    const grilla = (productos) => (
        <div className="buscar__grilla">
            {productos.map((producto) => (
                <TarjetaProducto
                    key={producto.slug}
                    producto={producto}
                    disposicion="apilada"
                    favorito={favoritos.has(producto.slug)}
                    onFavorito={cambiarFavorito}
                />
            ))}
        </div>
    );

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
                        {grilla(sugeridos)}
                    </>
                )}

                {q && resultados.length > 0 && (
                    <>
                        <div className="buscar__encabezado">
                            <h1 className="buscar__titulo">Resultados para “{q}”</h1>
                            <p className="buscar__cantidad" aria-live="polite">
                                {resultados.length} {resultados.length === 1 ? 'producto' : 'productos'}
                            </p>
                        </div>
                        {grilla(resultados)}
                    </>
                )}

                {q && resultados.length === 0 && (
                    <>
                        <EstadoVacio icono="buscar" titulo="Sin resultados" texto={`No encontramos “${q}”. Probá con otra palabra o elegí una búsqueda popular.`}>
                            <Link to="/novedades" className="btn">Ver novedades</Link>
                        </EstadoVacio>
                        <h2 className="buscar__titulo buscar__titulo--sugeridos">Te puede gustar</h2>
                        {grilla(sugeridos)}
                    </>
                )}
            </div>
        </div>
    );
}
