import '../../styles/tienda/checkout.css';

// Tarjeta con radio del checkout: "Envío a domicilio · Llega en 3 a 5 días hábiles · $ 6.000"
// Varias con el mismo name forman un grupo; la elegida se marca con borde bordó.
export default function OpcionCheckout({ name, valor, elegida, onElegir, titulo, detalle, precio }) {
    return (
        <label className={`opcion-checkout ${elegida ? 'opcion-checkout--elegida' : ''}`}>
            <input type="radio" name={name} value={valor} checked={elegida} onChange={() => onElegir(valor)} />
            <span className="opcion-checkout__textos">
                <span className="opcion-checkout__titulo">{titulo}</span>
                {detalle && <span className="opcion-checkout__detalle">{detalle}</span>}
            </span>
            {precio != null && <span className="opcion-checkout__precio">{precio}</span>}
        </label>
    );
}
