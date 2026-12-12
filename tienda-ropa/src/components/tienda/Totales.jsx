import { formatoPrecio } from '../../utils/formato';
import '../../styles/tienda/checkout.css';

// Subtotal / Envío / Descuento / Total.  filas: [{ texto, valor }] (número = precio, texto = tal cual)
// variante 'tienda': total grande en velvet.  'admin': total en negrita.
export default function Totales({ filas, total, nota, variante = 'tienda' }) {
    const mostrar = (valor) => (typeof valor === 'number' ? formatoPrecio(valor) : valor);

    return (
        <div className={`totales totales--${variante}`}>
            <dl>
                {filas.map((fila) => (
                    <div key={fila.texto} className="totales__fila">
                        <dt>{fila.texto}</dt>
                        <dd>{mostrar(fila.valor)}</dd>
                    </div>
                ))}
                <div className="totales__fila totales__total">
                    <dt>Total</dt>
                    <dd>{mostrar(total)}</dd>
                </div>
            </dl>
            {nota && <p className="totales__nota">{nota}</p>}
        </div>
    );
}
