import { useState } from 'react';
import Icono from '../ui/Icono';
import { dosDigitos } from '../../utils/formato';
import '../../styles/tienda/detalle-producto.css';

// Miniaturas a la izquierda + foto grande (en mobile: foto + puntitos)
export default function Galeria({ imagenes, nombre }) {
    const [actual, setActual] = useState(0);
    const total = imagenes.length;
    const ir = (paso) => setActual((a) => (a + paso + total) % total);

    return (
        <div className="galeria">
            <div className="galeria__miniaturas">
                {imagenes.map((src, i) => (
                    <button
                        key={src}
                        type="button"
                        className={`miniatura ${i === actual ? 'activa' : ''}`}
                        onClick={() => setActual(i)}
                        aria-label={`Ver foto ${i + 1}`}
                        aria-current={i === actual}
                    >
                        <img src={src} alt="" />
                    </button>
                ))}
            </div>

            <div className="galeria__principal">
                {/* key: al cambiar de foto se vuelve a montar y hace el fundido */}
                <img key={imagenes[actual]} src={imagenes[actual]} alt={`${nombre}, foto ${actual + 1} de ${total}`} />

                {total > 1 && (
                    <>
                        <div className="galeria__controles">
                            <span className="etiqueta">{dosDigitos(actual + 1)} / {dosDigitos(total)}</span>
                            <div>
                                <button type="button" className="icono" onClick={() => ir(-1)} aria-label="Foto anterior">
                                    <Icono nombre="flechaIzq" tamanio={16} />
                                </button>
                                <button type="button" className="icono" onClick={() => ir(1)} aria-label="Foto siguiente">
                                    <Icono nombre="flechaDer" tamanio={16} />
                                </button>
                            </div>
                        </div>
                        <div className="galeria__puntos" aria-hidden="true">
                            {imagenes.map((src, i) => (
                                <span key={src} className={`galeria__punto ${i === actual ? 'activo' : ''}`} />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
