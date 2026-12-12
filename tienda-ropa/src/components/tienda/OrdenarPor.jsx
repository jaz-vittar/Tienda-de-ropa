import { useId } from 'react';
import { Dropdown } from 'react-bootstrap';
import Icono from '../ui/Icono';
import '../../styles/tienda/listado-productos.css';

const opcionesPorDefecto = [
    { valor: 'destacados', texto: 'Destacados' },
    { valor: 'nuevos', texto: 'Más nuevos' },
    { valor: 'precio-asc', texto: 'Menor precio' },
    { valor: 'precio-desc', texto: 'Mayor precio' },
];

export default function OrdenarPor({ valor, onCambiar, opciones = opcionesPorDefecto }) {
    const id = useId();
    const actual = opciones.find((o) => o.valor === valor) ?? opciones[0];

    return (
        <Dropdown className="ordenar" align="end" onSelect={(clave) => onCambiar?.(clave)}>
            <Dropdown.Toggle as="button" type="button" id={id} className="ordenar__boton link-texto">
                <span className="ordenar__rotulo">Ordenar</span>
                <span>{actual.texto}</span>
                <Icono nombre="chevronAbajo" tamanio={14} />
            </Dropdown.Toggle>
            <Dropdown.Menu>
                {opciones.map((opcion) => (
                    <Dropdown.Item key={opcion.valor} as="button" eventKey={opcion.valor} active={opcion.valor === actual.valor}>
                        {opcion.texto}
                    </Dropdown.Item>
                ))}
            </Dropdown.Menu>
        </Dropdown>
    );
}
