import { useId } from 'react';
import '../../styles/admin/dashboard.css';

// Barras de una sola serie. El día pico va en velvet y con su valor a la vista;
// el resto muestra el valor al pasar el mouse o con el teclado.
// datos: [{ etiqueta: '19', valor: 1650 }]
export default function GraficoVentas({ titulo = 'Ventas por día', unidad = 'en miles de $', datos }) {
    const idTitulo = useId();
    const maximo = Math.max(...datos.map((d) => d.valor), 1);
    const formato = (n) => n.toLocaleString('es-AR');

    return (
        <section className="grafico-ventas" aria-labelledby={idTitulo}>
            <div className="grafico-ventas__cabecera">
                <h2 id={idTitulo}>{titulo}</h2>
                <p>{unidad}</p>
            </div>

            <ol className="grafico-ventas__barras" aria-hidden="true">
                {datos.map((d) => {
                    const pico = d.valor === maximo;
                    return (
                        <li
                            key={d.etiqueta}
                            className={`grafico-ventas__columna ${pico ? 'grafico-ventas__columna--pico' : ''}`}
                            tabIndex={-1}
                        >
                            <span className="grafico-ventas__pista">
                                <span className="grafico-ventas__valor">{formato(d.valor)}</span>
                                <span className="grafico-ventas__barra" style={{ height: `calc((100% - 26px) * ${d.valor / maximo})` }} />
                            </span>
                            <span className="grafico-ventas__dia">{d.etiqueta}</span>
                        </li>
                    );
                })}
            </ol>

            {/* Misma información en tabla, para lectores de pantalla */}
            <table className="visually-hidden">
                <caption>{titulo} ({unidad})</caption>
                <thead><tr><th scope="col">Día</th><th scope="col">Ventas</th></tr></thead>
                <tbody>
                    {datos.map((d) => (
                        <tr key={d.etiqueta}><td>{d.etiqueta}</td><td>{formato(d.valor)}</td></tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}
