import { Accordion } from 'react-bootstrap';
import '../../styles/tienda/detalle-producto.css';

// Descripción / Composición y cuidados / Envíos y cambios   secciones: [{ titulo, contenido }]
export default function DetallesProducto({ secciones, abierta = '0' }) {
    return (
        <Accordion defaultActiveKey={abierta} className="detalles-producto">
            {secciones.map((seccion, i) => (
                <Accordion.Item key={seccion.titulo} eventKey={String(i)}>
                    <Accordion.Header as="h3">{seccion.titulo}</Accordion.Header>
                    <Accordion.Body>{seccion.contenido}</Accordion.Body>
                </Accordion.Item>
            ))}
        </Accordion>
    );
}
