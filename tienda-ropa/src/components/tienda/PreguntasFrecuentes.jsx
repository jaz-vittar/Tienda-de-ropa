import { useState } from 'react';
import { Accordion } from 'react-bootstrap';
import Pestanias from '../ui/Pestanias';
import '../../styles/tienda/ayuda.css';

// preguntas: [{ id, categoria, pregunta, respuesta }]   categorias: [{ valor, texto }]
// categoria + onCambiarCategoria: opcionales, para manejar el filtro desde la página (ej: /ayuda/envios)
// vacio: lo que se muestra si no hay preguntas para mostrar
export default function PreguntasFrecuentes({ preguntas, categorias = [], categoria: categoriaExterna, onCambiarCategoria, vacio }) {
    const [categoriaInterna, setCategoriaInterna] = useState('todas');
    const categoria = categoriaExterna ?? categoriaInterna;

    const cambiar = (valor) => {
        setCategoriaInterna(valor);
        onCambiarCategoria?.(valor);
    };

    const visibles = categoria === 'todas' ? preguntas : preguntas.filter((p) => p.categoria === categoria);

    return (
        <section className="faq">
            {categorias.length > 0 && (
                <Pestanias
                    etiqueta="Filtrar preguntas"
                    opciones={[{ valor: 'todas', texto: 'Todas' }, ...categorias]}
                    valor={categoria}
                    onCambiar={cambiar}
                    desplazable
                />
            )}
            {visibles.length === 0 ? vacio : (
                // key: si cambia lo que se muestra, se abre de nuevo la primera
                <Accordion key={visibles.map((p) => p.id).join()} defaultActiveKey={visibles[0]?.id} className="faq__lista">
                    {visibles.map((p) => (
                        <Accordion.Item key={p.id} eventKey={p.id} className="faq__item">
                            <Accordion.Header as="h3">{p.pregunta}</Accordion.Header>
                            <Accordion.Body>{p.respuesta}</Accordion.Body>
                        </Accordion.Item>
                    ))}
                </Accordion>
            )}
        </section>
    );
}
