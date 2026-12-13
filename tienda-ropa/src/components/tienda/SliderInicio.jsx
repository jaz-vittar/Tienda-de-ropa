import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icono from '../ui/Icono';
import { dosDigitos } from '../../utils/formato';
import '../../styles/tienda/inicio.css';

// slides: [{ id, imagen, alt, eyebrow, titulo (nodo), link: { texto, to } }]
// imagen: 'url' o ['url', 'url', 'url'] (varias fotos lado a lado; en celular se ve la primera)
// Cambia cada 6 s (la barrita de progreso de animaciones.css dura lo mismo).
export default function SliderInicio({ slides, intervalo = 6000 }) {
    const [activa, setActiva] = useState(0);
    const total = slides.length;

    useEffect(() => {
        if (total < 2) return undefined;
        const id = setTimeout(() => setActiva((a) => (a + 1) % total), intervalo);
        return () => clearTimeout(id);
    }, [activa, total, intervalo]);

    const ir = (paso) => setActiva((a) => (a + paso + total) % total);

    return (
        <section className="slider-inicio slider" aria-roledescription="carrusel" aria-label="Colecciones destacadas">
            {slides.map((slide, i) => (
                <div key={slide.id} className={`slider__foto ${i === activa ? 'activa' : ''}`} aria-hidden={i !== activa}>
                    {Array.isArray(slide.imagen) ? (
                        <div className="slider-inicio__fotos">
                            {slide.imagen.map((src, j) => <img key={src} src={src} alt={j === 0 ? slide.alt ?? '' : ''} />)}
                        </div>
                    ) : slide.imagen && <img src={slide.imagen} alt={slide.alt ?? ''} />}
                    {/* El texto se monta solo en la activa para que la animación arranque de nuevo */}
                    {i === activa && (
                        <div className="slider-inicio__texto contenedor">
                            {slide.eyebrow && <p className="etiqueta anim-subir delay-1">{slide.eyebrow}</p>}
                            <h2 className="slider-inicio__titulo anim-subir delay-2">{slide.titulo}</h2>
                            {slide.link && (
                                <Link to={slide.link.to} className="link-texto link-subrayado anim-subir delay-3">
                                    {slide.link.texto} →
                                </Link>
                            )}
                        </div>
                    )}
                </div>
            ))}

            {total > 1 && (
                <div className="slider-inicio__controles">
                    <span className="etiqueta" aria-live="polite">{dosDigitos(activa + 1)} / {dosDigitos(total)}</span>
                    <div className="slider-inicio__barras">
                        {slides.map((slide, i) => (
                            <button
                                key={slide.id}
                                type="button"
                                className="slider-inicio__barra-boton"
                                onClick={() => setActiva(i)}
                                aria-label={`Ir a la diapositiva ${i + 1}`}
                                aria-current={i === activa}
                            >
                                <span className={`slider__barra ${i === activa ? 'activa' : ''}`} />
                            </button>
                        ))}
                    </div>
                    <button type="button" className="icono" onClick={() => ir(-1)} aria-label="Anterior">
                        <Icono nombre="flechaIzq" tamanio={16} />
                    </button>
                    <button type="button" className="icono" onClick={() => ir(1)} aria-label="Siguiente">
                        <Icono nombre="flechaDer" tamanio={16} />
                    </button>
                </div>
            )}
        </section>
    );
}
