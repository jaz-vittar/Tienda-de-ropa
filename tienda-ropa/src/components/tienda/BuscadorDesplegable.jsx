import { useState } from 'react';
import { Offcanvas } from 'react-bootstrap';
import PanelBusqueda from './PanelBusqueda';
import '../../styles/tienda/buscador.css';

// El buscador que baja desde arriba al tocar la lupa del header
export default function BuscadorDesplegable({ abierto, onCerrar, onBuscar, populares, recientes }) {
    const [valor, setValor] = useState('');

    const buscar = (texto) => {
        if (!texto?.trim()) return;
        onBuscar?.(texto.trim());
        onCerrar();
    };

    return (
        <Offcanvas show={abierto} onHide={onCerrar} placement="top" className="buscador-desplegable" aria-label="Buscador">
            <PanelBusqueda
                valor={valor}
                onCambiar={setValor}
                onBuscar={buscar}
                onCerrar={onCerrar}
                populares={populares}
                recientes={recientes}
                autoFocus
            />
        </Offcanvas>
    );
}
