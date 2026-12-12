import '../../styles/admin/tablas.css';

// Tabla genérica del panel (productos, pedidos, clientes, usuarios...).
// columnas: [{ clave, titulo, alinear: 'izq' | 'der' | 'centro', ancho, render: (fila) => node }]
// filas: array de objetos.  claveFila: nombre del campo id.
// onFila: hace clickeable la fila (ej: abrir detalle).  vacio: lo que se muestra sin filas.
// claseFila(fila): clase extra para una fila (ej: 'tabla-admin__fila--apagada' en los inactivos)
export default function TablaAdmin({ columnas, filas, claveFila = 'id', onFila, claseFila, vacio = 'No hay resultados.', titulo }) {
    return (
        <div className="tabla-admin">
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
                                <td key={col.clave} className={`tabla-admin__celda--${col.alinear ?? 'izq'}`}>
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
