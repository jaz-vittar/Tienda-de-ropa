import { Link } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import Icono from '../ui/Icono';
import EstadoVacio from '../ui/EstadoVacio';
import BarraEnvioGratis from './BarraEnvioGratis';
import ItemBolsa from './ItemBolsa';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/tienda/bolsa.css';

// Carrito que entra desde la derecha
export default function BolsaLateral({ abierto, onCerrar, items = [], envioGratisDesde = 250000, cuotas = 6, onCambiarCantidad, onEliminar }) {
    const subtotal = items.reduce((suma, i) => suma + (i.precioOferta ?? i.precio) * i.cantidad, 0);
    const cantidad = items.reduce((suma, i) => suma + i.cantidad, 0);

    return (
        <Offcanvas show={abierto} onHide={onCerrar} placement="end" className="bolsa-lateral" aria-labelledby="titulo-bolsa">
            <div className="bolsa-lateral__cabecera">
                <h2 id="titulo-bolsa" className="bolsa-lateral__titulo">
                    Tu bolsa <span className="cursiva">({cantidad})</span>
                </h2>
                <button type="button" className="icono" onClick={onCerrar} aria-label="Cerrar bolsa">
                    <Icono nombre="cerrar" tamanio={22} />
                </button>
            </div>

            {items.length === 0 ? (
                <EstadoVacio icono="bolsa" titulo="Tu bolsa está vacía" texto="Guardá lo que te guste y volvé cuando quieras.">
                    <Link to="/novedades" className="btn" onClick={onCerrar}>Ver novedades</Link>
                </EstadoVacio>
            ) : (
                <>
                    <BarraEnvioGratis subtotal={subtotal} minimo={envioGratisDesde} />

                    <ul className="bolsa-lateral__items">
                        {items.map((item) => (
                            <li key={item.id}>
                                <ItemBolsa
                                    item={item}
                                    onCambiarCantidad={(n) => onCambiarCantidad?.(item.id, n)}
                                    onEliminar={() => onEliminar?.(item.id)}
                                    onIrAProducto={onCerrar}
                                />
                            </li>
                        ))}
                    </ul>

                    <div className="bolsa-lateral__pie">
                        <div className="bolsa-lateral__subtotal">
                            <span>Subtotal</span>
                            <strong>{formatoPrecio(subtotal)}</strong>
                        </div>
                        <p className="bolsa-lateral__cuotas">
                            {cuotas} cuotas sin interés de {formatoPrecio(subtotal / cuotas)} · el envío se calcula en el checkout
                        </p>
                        <Link to="/checkout" className="btn bolsa-lateral__boton" onClick={onCerrar}>Finalizar compra</Link>
                        <Link to="/bolsa" className="btn btn--contorno bolsa-lateral__boton" onClick={onCerrar}>Ver bolsa completa</Link>
                        <button type="button" className="bolsa-lateral__seguir" onClick={onCerrar}>Seguir comprando</button>
                    </div>
                </>
            )}
        </Offcanvas>
    );
}
