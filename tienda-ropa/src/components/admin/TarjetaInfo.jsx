import '../../styles/admin/layout-admin.css';

// Tarjetas laterales con rótulo velvet: CLIENTE, ENTREGA, PAGO, NOTA INTERNA
export default function TarjetaInfo({ titulo, children }) {
    return (
        <section className="tarjeta-info">
            <h2 className="etiqueta tarjeta-info__titulo">{titulo}</h2>
            <div className="tarjeta-info__cuerpo">{children}</div>
        </section>
    );
}
