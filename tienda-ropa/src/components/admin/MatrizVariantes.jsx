import Cantidad from '../ui/Cantidad';
import { claveVariante } from '../../utils/formato';
import '../../styles/admin/productos-categorias.css';

// Stock por color × talle: cada celda tiene − n + y el SKU de la variante abajo.
// colores: [{ nombre, hex }]   talles: ['XS', 'S', ...]
// stock: { 'Marfil|XS': 3 } (clave armada con claveVariante de utils/formato)
// onCambiar(color, talle, cantidad)   sku(color, talle): texto chico de cada celda
// stockBajo: hasta cuántas unidades la celda se pinta rosada
export default function MatrizVariantes({ colores, talles, stock, onCambiar, sku, stockBajo = 3 }) {
    const valor = (color, talle) => stock[claveVariante(color, talle)] ?? 0;

    return (
        <div className="matriz">
            <table>
                <caption className="visually-hidden">Stock por color y talle</caption>
                <thead>
                    <tr>
                        <th scope="col" className="matriz__esquina">Color / talle</th>
                        {talles.map((t) => <th key={t} scope="col">{t}</th>)}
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
                                    <td key={talle}>
                                        <div className={`matriz__celda ${n <= stockBajo ? 'matriz__celda--bajo' : ''}`}>
                                            <Cantidad
                                                variante="plano"
                                                valor={n}
                                                onCambiar={(cantidad) => onCambiar?.(color.nombre, talle, cantidad)}
                                                etiqueta={`Stock ${color.nombre} talle ${talle}`}
                                            />
                                            {sku && <span className="matriz__sku">{sku(color.nombre, talle)}</span>}
                                        </div>
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
