import { useState } from 'react';
import Icono from '../ui/Icono';
import { dosDigitos } from '../../utils/formato';
import '../../styles/tienda/detalle-producto.css';

// Miniaturas a la izquierda + foto grande (en mobile: foto + puntitos).
// imagenes: ['url', ...]; las que vengan en null se ven como recuadro de espera.
// children: lo que va encima de la foto (ej: badge "Nuevo" y corazón en mobile)
export default function Galeria({ imagenes, nombre, children }) {
    const [actual, setActual] = useState(0);
    const total = imagenes.length;
    const ir = (paso) => setActual((a) => (a + paso + total) % total);

    // En celular: deslizar con el dedo para pasar de foto
    const [inicioToque, setInicioToque] = useState(null);
    const terminarToque = (e) => {
        if (inicioToque == null) return;
        const distancia = e.changedTouches[0].clientX - inicioToque;
        if (Math.abs(distancia) > 40) ir(distancia < 0 ? 1 : -1);
        setInicioToque(null);
    };

    return (
        <div className="galeria">
            <div className="galeria__miniaturas">
                {imagenes.map((src, i) => (
                    <button
                        key={i}
                        type="button"
                        className={`miniatura ${i === actual ? 'activa' : ''}`}
                        onClick={() => setActual(i)}
                        aria-label={`Ver foto ${i + 1}`}
                        aria-current={i === actual}
                    >
                        {src && <img src={src} alt="" />}
                    </button>
                ))}
            </div>

            <div
                className="galeria__principal"
                onTouchStart={(e) => setInicioToque(e.touches[0].clientX)}
                onTouchEnd={terminarToque}
            >
                {/* key: al cambiar de foto se vuelve a montar y hace el fundido */}
                {imagenes[actual]
                    ? <img key={actual} src={imagenes[actual]} alt={`${nombre}, foto ${actual + 1} de ${total}`} />
                    : <div key={actual} className="galeria__espera" role="img" aria-label={`${nombre}, foto ${actual + 1} de ${total}`} />}

                {children}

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
                        <div className="galeria__puntos">
                            {imagenes.map((src, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    className={`galeria__punto ${i === actual ? 'activo' : ''}`}
                                    onClick={() => setActual(i)}
                                    aria-label={`Ver foto ${i + 1}`}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
