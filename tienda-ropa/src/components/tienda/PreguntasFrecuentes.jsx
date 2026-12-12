import { useState } from 'react';
import { Accordion } from 'react-bootstrap';
import Pestanias from '../ui/Pestanias';
import '../../styles/tienda/ayuda.css';

// preguntas: [{ id, categoria, pregunta, respuesta }]   categorias: [{ valor, texto }]
export default function PreguntasFrecuentes({ preguntas, categorias = [] }) {
    const [categoria, setCategoria] = useState('todas');
    const visibles = categoria === 'todas' ? preguntas : preguntas.filter((p) => p.categoria === categoria);

    return (
        <section className="faq">
            {categorias.length > 0 && (
                <Pestanias
                    etiqueta="Filtrar preguntas"
                    opciones={[{ valor: 'todas', texto: 'Todas' }, ...categorias]}
                    valor={categoria}
                    onCambiar={setCategoria}
                />
            )}
            {/* key: al cambiar de filtro se abre de nuevo la primera */}
            <Accordion key={categoria} defaultActiveKey={visibles[0]?.id} className="faq__lista">
                {visibles.map((p) => (
                    <Accordion.Item key={p.id} eventKey={p.id} className="faq__item">
                        <Accordion.Header as="h3">{p.pregunta}</Accordion.Header>
                        <Accordion.Body>{p.respuesta}</Accordion.Body>
                    </Accordion.Item>
                ))}
            </Accordion>
        </section>
    );
}
