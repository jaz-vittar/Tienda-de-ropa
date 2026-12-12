import { useId, useState } from 'react';
import TarjetaInfo from './TarjetaInfo';
import '../../styles/admin/pedidos.css';

// Nota que solo ve el equipo. onGuardar(texto)
export default function NotaInterna({ valorInicial = '', onGuardar, titulo = 'Nota interna' }) {
    const [texto, setTexto] = useState(valorInicial);
    const id = useId();
    const sinCambios = texto.trim() === valorInicial.trim();

    const enviar = (e) => {
        e.preventDefault();
        onGuardar?.(texto.trim());
    };

    return (
        <TarjetaInfo titulo={titulo}>
            <form className="nota-interna" onSubmit={enviar}>
                <label htmlFor={id} className="visually-hidden">{titulo}</label>
                <textarea
                    id={id}
                    className="input nota-interna__texto"
                    rows={4}
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    placeholder="Solo la ve el equipo..."
                />
                <button type="submit" className="btn btn--contorno btn--chico" disabled={sinCambios}>
                    Guardar nota
                </button>
            </form>
        </TarjetaInfo>
    );
}
