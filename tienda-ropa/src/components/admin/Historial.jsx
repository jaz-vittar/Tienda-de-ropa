import '../../styles/admin/pedidos.css';

// Línea de tiempo: movimientos del pedido, devolución o cliente (el más nuevo arriba).
// eventos: [{ id, texto, fecha: '12/12 · 10:30', autor: 'Lucía' }]
export default function Historial({ eventos }) {
    return (
        <ol className="historial">
            {eventos.map((evento, i) => (
                <li key={evento.id} className={`historial__evento ${i === 0 ? 'historial__evento--ultimo' : ''}`}>
                    <span className="historial__punto" aria-hidden="true" />
                    <div>
                        <p className="historial__texto">{evento.texto}</p>
                        <p className="historial__meta">
                            {evento.fecha}
                            {evento.autor && ` · ${evento.autor}`}
                        </p>
                    </div>
                </li>
            ))}
        </ol>
    );
}
