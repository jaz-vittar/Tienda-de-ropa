import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import Pestanias from '../../../components/ui/Pestanias';
import EstadoVacio from '../../../components/ui/EstadoVacio';
import TarjetaPedidoCliente from '../../../components/tienda/TarjetaPedidoCliente';
import { ErrorCarga } from '../../../components/tienda/TarjetaCargando';

// Qué estados entran en cada filtro ("Cancelado" solo aparece en Todos)
const enCurso = ['pendiente de pago', 'pagado', 'en preparación', 'enviado'];

const filtros = [
    { valor: 'todos', texto: 'Todos' },
    { valor: 'en-curso', texto: 'En curso' },
    { valor: 'entregados', texto: 'Entregados' },
];

// Resumen de un pedido para la tarjeta de la lista
const resumir = (pedido) => ({
    numero: pedido.numero,
    fecha: pedido.fecha,
    estado: pedido.estado,
    prendas: pedido.productos.reduce((suma, p) => suma + p.cantidad, 0),
    imagenes: pedido.productos.map((p) => p.imagen).filter(Boolean),
    total: pedido.total,
});

export default function MisPedidos() {
    const { pedidos, cargandoPedidos, errorPedidos, recargarPedidos } = useOutletContext();
    const [filtro, setFiltro] = useState('todos');

    const visibles = pedidos.filter((p) => {
        const estado = p.estado.toLowerCase();
        if (filtro === 'en-curso') return enCurso.includes(estado);
        if (filtro === 'entregados') return estado === 'entregado';
        return true;
    });

    return (
        <section className="mis-pedidos" aria-labelledby="titulo-mis-pedidos">
            <div className="mis-pedidos__cabecera">
                <h2 id="titulo-mis-pedidos" className="cuenta-titulo">Mis pedidos</h2>
                <Pestanias opciones={filtros} valor={filtro} onCambiar={setFiltro} etiqueta="Filtrar pedidos" />
            </div>

            {cargandoPedidos ? (
                <p className="mis-pedidos__cargando" aria-live="polite">Cargando tus pedidos…</p>
            ) : errorPedidos ? (
                <ErrorCarga error={errorPedidos} onReintentar={recargarPedidos} titulo="No pudimos cargar tus pedidos" />
            ) : visibles.length > 0 ? (
                <ul className="mis-pedidos__lista">
                    {visibles.map((pedido) => (
                        <li key={pedido.numero}>
                            <TarjetaPedidoCliente pedido={resumir(pedido)} />
                        </li>
                    ))}
                </ul>
            ) : (
                <EstadoVacio
                    icono="bolsa"
                    titulo={pedidos.length === 0 ? 'Todavía no hiciste pedidos' : 'No hay pedidos en esta sección'}
                    texto={pedidos.length === 0 ? 'Cuando compres algo lo vas a poder seguir desde acá.' : undefined}
                >
                    {pedidos.length === 0 && <Link to="/novedades" className="btn">Ver novedades</Link>}
                </EstadoVacio>
            )}
        </section>
    );
}
