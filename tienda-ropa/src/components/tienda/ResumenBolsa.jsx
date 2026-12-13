import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import BarraEnvioGratis from './BarraEnvioGratis';
import Totales from './Totales';
import MediosPago from './MediosPago';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/ui/formularios.css';
import '../../styles/tienda/bolsa.css';

// Columna "Resumen" de la página de la bolsa
// envio: { costo, texto } cuando ya se calculó; descuento: monto ya aplicado
// cuponAplicado: { codigo, porcentaje } -> en lugar del campo muestra "HIBIA10 · 10% off  Quitar"
export default function ResumenBolsa({
    subtotal, envioGratisDesde = 250000, cuotas = 6, descuento = 0, envio,
    onAplicarCupon, errorCupon, cuponAplicado, onQuitarCupon, onCalcularEnvio, errorEnvio,
}) {
    const idCupon = useId();
    const idEnvio = useId();
    const [cupon, setCupon] = useState('');
    const [codigoPostal, setCodigoPostal] = useState('');

    const costoEnvio = envio?.costo ?? 0;
    const total = subtotal - descuento + costoEnvio;

    const filas = [
        { texto: 'Subtotal', valor: subtotal },
        ...(descuento ? [{ texto: cuponAplicado ? `Descuento (${cuponAplicado.codigo})` : 'Descuento', valor: `− ${formatoPrecio(descuento)}` }] : []),
        { texto: 'Envío', valor: envio ? (costoEnvio === 0 ? 'Gratis' : costoEnvio) : 'Se calcula en el checkout' },
    ];

    return (
        <aside className="resumen-bolsa">
            <h2 className="resumen-bolsa__titulo">Resumen</h2>
            {/* El envío gratis se mide con el descuento ya restado */}
            <BarraEnvioGratis subtotal={subtotal - descuento} minimo={envioGratisDesde} />

            {cuponAplicado ? (
                <div className="resumen-bolsa__form">
                    <p className="etiqueta">Código de descuento</p>
                    <div className="resumen-bolsa__cupon" role="status">
                        <span><strong>{cuponAplicado.codigo}</strong> · {cuponAplicado.porcentaje}% off</span>
                        <button type="button" className="link-texto" onClick={onQuitarCupon}>Quitar</button>
                    </div>
                </div>
            ) : (
                <form className="resumen-bolsa__form" onSubmit={(e) => { e.preventDefault(); onAplicarCupon?.(cupon.trim()); }}>
                    <label htmlFor={idCupon} className="etiqueta">Código de descuento</label>
                    <div className="resumen-bolsa__fila">
                        <input
                            id={idCupon}
                            className={`input input--pill ${errorCupon ? 'input--error' : ''}`}
                            placeholder="Probá con HIBIA10"
                            value={cupon}
                            onChange={(e) => setCupon(e.target.value.toUpperCase())}
                            aria-invalid={errorCupon ? true : undefined}
                        />
                        <button type="submit" className="btn btn--oscuro btn--chico">Aplicar</button>
                    </div>
                    {errorCupon && <p className="campo__error">{errorCupon}</p>}
                </form>
            )}

            <form className="resumen-bolsa__form" onSubmit={(e) => { e.preventDefault(); onCalcularEnvio?.(codigoPostal.trim()); }}>
                <label htmlFor={idEnvio} className="etiqueta">Calcular envío</label>
                <div className="resumen-bolsa__fila">
                    <input
                        id={idEnvio}
                        className={`input input--pill ${errorEnvio ? 'input--error' : ''}`}
                        placeholder="Código postal"
                        inputMode="numeric"
                        maxLength={4}
                        value={codigoPostal}
                        onChange={(e) => setCodigoPostal(e.target.value.replace(/\D/g, ''))}
                        aria-invalid={errorEnvio ? true : undefined}
                    />
                    <button type="submit" className="btn btn--contorno btn--chico">Calcular</button>
                </div>
                {errorEnvio && <p className="campo__error">{errorEnvio}</p>}
                {!errorEnvio && envio?.texto && <p className="resumen-bolsa__envio">{envio.texto}</p>}
            </form>

            <Totales filas={filas} total={total} nota={`o ${cuotas} cuotas sin interés de ${formatoPrecio(total / cuotas)}`} />

            <Link to="/checkout" className="btn resumen-bolsa__boton">Finalizar compra</Link>
            <MediosPago medios={['Visa', 'Mastercard', 'Billetera', 'Transferencia']} centrado />
        </aside>
    );
}
