import '../../styles/tienda/header.css';

// Franja azul que se desplaza sola. El contenido se repite para que no se corte.
export default function BarraAnuncios({ mensajes }) {
    const repetidos = [...mensajes, ...mensajes];

    return (
        <div className="barra-anuncios marquesina" role="region" aria-label="Anuncios">
            <div className="marquesina__pista">
                {repetidos.map((mensaje, i) => (
                    <span key={i} className="barra-anuncios__item etiqueta" aria-hidden={i >= mensajes.length || undefined}>
                        {mensaje}
                        <span className="barra-anuncios__estrella" aria-hidden="true">✦</span>
                    </span>
                ))}
            </div>
        </div>
    );
}
