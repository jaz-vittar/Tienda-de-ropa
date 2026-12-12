import { useTablaAngosta } from '../../hooks/useTablaAngosta';
import '../../styles/admin/tablas.css';

// Tabla genérica del panel (productos, pedidos, clientes, usuarios...).
// columnas: [{ clave, titulo, alinear: 'izq' | 'der' | 'centro', ancho, render: (fila) => node }]
// filas: array de objetos.  claveFila: nombre del campo id.
// onFila: hace clickeable la fila (ej: abrir detalle).  vacio: lo que se muestra sin filas.
// claseFila(fila): clase extra para una fila (ej: 'tabla-admin__fila--apagada' en los inactivos)
// Si la tabla no entra en su lugar (celular, tablet, o compu chica con el menú), cada fila se ve
// como una tarjeta, con el título de la columna al lado de cada dato.
// Si el título no es texto (un ícono, un checkbox), pasá etiqueta: 'Texto' en la columna.
export default function TablaAdmin({ columnas, filas, claveFila = 'id', onFila, claseFila, vacio = 'No hay resultados.', titulo }) {
    const [ref, angosta] = useTablaAngosta();
    const etiquetaDe = (col) => col.etiqueta ?? (typeof col.titulo === 'string' ? col.titulo : '');

    return (
        <div ref={ref} className={`tabla-admin ${angosta ? 'tabla-admin--tarjetas' : ''}`}>
            <table>
                {titulo && <caption className="visually-hidden">{titulo}</caption>}
                <thead>
                    <tr>
                        {columnas.map((col) => (
                            <th
                                key={col.clave}
                                scope="col"
                                className={`tabla-admin__celda--${col.alinear ?? 'izq'}`}
                                style={col.ancho ? { width: col.ancho } : undefined}
                            >
                                {col.titulo}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {filas.length === 0 && (
                        <tr>
                            <td colSpan={columnas.length} className="tabla-admin__vacio">{vacio}</td>
                        </tr>
                    )}
                    {filas.map((fila) => (
                        <tr
                            key={fila[claveFila]}
                            className={`${onFila ? 'tabla-admin__fila--click' : ''} ${claseFila?.(fila) ?? ''}`}
                            onClick={onFila ? () => onFila(fila) : undefined}
                        >
                            {columnas.map((col) => (
                                <td key={col.clave} className={`tabla-admin__celda--${col.alinear ?? 'izq'}`} data-etiqueta={etiquetaDe(col)}>
                                    {col.render ? col.render(fila) : fila[col.clave]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
