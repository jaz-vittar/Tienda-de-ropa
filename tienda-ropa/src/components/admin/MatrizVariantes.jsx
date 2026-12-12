import { claveVariante } from '../../utils/formato';
import '../../styles/admin/tablas.css';
import '../../styles/admin/productos-categorias.css';

// Stock por color × talle.
// colores: [{ nombre, hex }]   talles: ['XS', 'S', ...]
// stock: { 'Arena|XS': 3 } (armá la clave con claveVariante de utils/formato)
// onCambiar(color, talle, cantidad)   stockBajo: hasta cuántas unidades se marca en amarillo

export default function MatrizVariantes({ colores, talles, stock, onCambiar, stockBajo = 2 }) {
    const valor = (color, talle) => stock[claveVariante(color, talle)] ?? 0;
    const totalColor = (color) => talles.reduce((suma, t) => suma + valor(color, t), 0);
    const total = colores.reduce((suma, c) => suma + totalColor(c.nombre), 0);

    const tono = (n) => (n === 0 ? 'matriz__input--cero' : n <= stockBajo ? 'matriz__input--bajo' : '');

    return (
        <div className="tabla-admin matriz">
            <table>
                <caption className="visually-hidden">Stock por color y talle</caption>
                <thead>
                    <tr>
                        <th scope="col">Color</th>
                        {talles.map((t) => <th key={t} scope="col" className="tabla-admin__celda--centro">{t}</th>)}
                        <th scope="col" className="tabla-admin__celda--der">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {colores.map((color) => (
                        <tr key={color.nombre}>
                            <th scope="row">
                                <span className="matriz__color">
                                    <span className="matriz__muestra" style={{ background: color.hex }} aria-hidden="true" />
                                    {color.nombre}
                                </span>
                            </th>
                            {talles.map((talle) => {
                                const n = valor(color.nombre, talle);
                                return (
                                    <td key={talle} className="tabla-admin__celda--centro">
                                        <input
                                            type="number"
                                            min={0}
                                            inputMode="numeric"
                                            className={`input input--chico matriz__input ${tono(n)}`}
                                            value={n}
                                            onChange={(e) => onCambiar?.(color.nombre, talle, Math.max(0, parseInt(e.target.value, 10) || 0))}
                                            aria-label={`Stock ${color.nombre} talle ${talle}`}
                                        />
                                    </td>
                                );
                            })}
                            <td className="tabla-admin__celda--der matriz__total">{totalColor(color.nombre)}</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr>
                        <th scope="row" colSpan={talles.length + 1}>Stock total</th>
                        <td className="tabla-admin__celda--der matriz__total">{total} u.</td>
                    </tr>
                </tfoot>
            </table>
        </div>
    );
}
