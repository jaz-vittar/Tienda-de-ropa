import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icono from '../../components/ui/Icono';
import EstadoVacio from '../../components/ui/EstadoVacio';
import ItemBolsa from '../../components/tienda/ItemBolsa';
import ResumenBolsa from '../../components/tienda/ResumenBolsa';
import TarjetaProducto from '../../components/tienda/TarjetaProducto';
import { useBolsa } from '../../hooks/useBolsa';
import { catalogo, compra, useApi } from '../../api';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/paginas/bolsa.css';

const envioGratisDesde = 250000;


// /bolsa
export default function Bolsa() {
    const { items, cantidad, subtotal, cambiarCantidad, eliminar, cupon, descuento, aplicarCupon, quitarCupon } = useBolsa();
    const [errorCupon, setErrorCupon] = useState(null);
    const [codigoPostal, setCodigoPostal] = useState(null);
    const [errorEnvio, setErrorEnvio] = useState(null);

    const usarCupon = async (codigo) => setErrorCupon(await aplicarCupon(codigo));

    const calcularEnvio = (cp) => {
        if (!/^\d{4}$/.test(cp)) {
            setErrorEnvio('Ingresá un código postal de 4 números.');
            return;
        }
        setErrorEnvio(null);
        setCodigoPostal(cp);
    };

    // Envío a domicilio según la API (POST /envios/cotizar). Se vuelve a pedir si cambia la bolsa
    // (ej: al sumar prendas llega al envío gratis).
    const neto = subtotal - descuento;
    const cotizacion = useApi(() => (codigoPostal ? compra.cotizarEnvio(codigoPostal, neto) : Promise.resolve(null)), [codigoPostal, neto]);
    let envio;
    if (codigoPostal && cotizacion.datos) {
        const costo = cotizacion.datos.domicilio;
        const gratis = costo === 0;
        envio = {
            costo,
            texto: gratis
                ? `¡Envío gratis a CP ${codigoPostal}! Llega en 3 a 5 días hábiles.`
                : `Envío a domicilio a CP ${codigoPostal}: ${formatoPrecio(costo)}. Llega en 3 a 5 días hábiles.`,
        };
    }

    // "Sumá a tu bolsa": accesorios de la API, los primeros 4 que no estén ya en la bolsa
    const { datos: accesorios } = useApi(() => catalogo.productos({ categoria: 'accesorios', porPagina: 8 }), []);
    const enLaBolsa = new Set(items.map((i) => i.slug));
    const paraSumar = (accesorios?.productos ?? []).filter((p) => !enLaBolsa.has(p.slug) && !p.sinStock).slice(0, 4);

    return (
        <div className="bolsa contenedor">
            <h1 className="bolsa__titulo">
                Tu bolsa <span className="cursiva bolsa__cantidad">({cantidad} {cantidad === 1 ? 'prenda' : 'prendas'})</span>
            </h1>

            {items.length === 0 ? (
                <EstadoVacio icono="bolsa" titulo="Tu bolsa está vacía" texto="Guardá lo que te guste y volvé cuando quieras.">
                    <Link to="/novedades" className="btn">Ver novedades</Link>
                </EstadoVacio>
            ) : (
                <div className="bolsa__grilla">
                    <section aria-label="Prendas en tu bolsa">
                        <ul className="bolsa__items">
                            {items.map((item) => (
                                <li key={item.id}>
                                    <ItemBolsa
                                        item={item}
                                        onCambiarCantidad={(n) => cambiarCantidad(item.id, n)}
                                        onEliminar={() => eliminar(item.id)}
                                    />
                                </li>
                            ))}
                        </ul>
                        <Link to="/novedades" className="bolsa__seguir link-texto">
                            <Icono nombre="flechaIzq" tamanio={14} />
                            Seguir comprando
                        </Link>
                    </section>

                    <ResumenBolsa
                        subtotal={subtotal}
                        envioGratisDesde={envioGratisDesde}
                        descuento={descuento}
                        envio={envio}
                        cuponAplicado={cupon}
                        onAplicarCupon={usarCupon}
                        errorCupon={errorCupon}
                        onQuitarCupon={() => { quitarCupon(); setErrorCupon(null); }}
                        onCalcularEnvio={calcularEnvio}
                        errorEnvio={errorEnvio ?? cotizacion.error?.mensaje}
                    />
                </div>
            )}

            {paraSumar.length > 0 && (
                <section className="bolsa__sumar" aria-labelledby="titulo-sumar">
                    <p className="etiqueta bolsa__eyebrow">Combina con lo que elegiste</p>
                    <h2 id="titulo-sumar" className="bolsa__subtitulo">Sumá a tu bolsa</h2>
                    <div className="bolsa__sugeridos">
                        {paraSumar.map((producto) => (
                            <TarjetaProducto key={producto.slug} producto={producto} disposicion="apilada" />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
