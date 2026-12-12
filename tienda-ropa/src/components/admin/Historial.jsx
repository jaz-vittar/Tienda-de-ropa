import '../../styles/admin/pedidos.css';

// Movimientos de un pedido, devolución o cliente (el más nuevo arriba): fecha | qué pasó | quién.
// eventos: [{ id, texto, fecha: '10/12 14:32', autor: 'Sistema' }]
export default function Historial({ eventos }) {
    return (
        <ol className="historial">
            {eventos.map((evento) => (
                <li key={evento.id} className="historial__evento">
                    <p className="historial__fecha">{evento.fecha}</p>
                    <p className="historial__texto">{evento.texto}</p>
                    {evento.autor && <p className="historial__autor">{evento.autor}</p>}
                </li>
            ))}
        </ol>
    );
}
