import '../../styles/tienda/footer.css';

const mediosPorDefecto = ['Visa', 'Mastercard', 'Amex', 'Billetera virtual', 'Transferencia'];

export default function MediosPago({ medios = mediosPorDefecto, centrado = false }) {
    return (
        <ul className={`medios-pago ${centrado ? 'medios-pago--centrado' : ''}`} aria-label="Medios de pago">
            {medios.map((medio) => <li key={medio} className="etiqueta">{medio}</li>)}
        </ul>
    );
}
