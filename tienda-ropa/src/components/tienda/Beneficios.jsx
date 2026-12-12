import Icono from '../ui/Icono';
import '../../styles/tienda/inicio.css';

const beneficiosPorDefecto = [
    { icono: 'camion', titulo: 'Envíos a todo el país', texto: 'Gratis desde $ 250.000' },
    { icono: 'tarjeta', titulo: '3 y 6 cuotas', texto: 'Sin interés con crédito' },
    { icono: 'cambio', titulo: 'Cambios', texto: 'Hasta 30 días' },
    { icono: 'local', titulo: 'Retiro en local', texto: 'Gratis en 48 h' },
];

// Franja con divisores en desktop; tarjetitas de a 2 en mobile
export default function Beneficios({ items = beneficiosPorDefecto }) {
    return (
        <ul className="beneficios">
            {items.map((item) => (
                <li key={item.titulo} className="beneficios__item">
                    <Icono nombre={item.icono} className="beneficios__icono" />
                    <p className="etiqueta beneficios__titulo">{item.titulo}</p>
                    <p className="beneficios__texto">{item.texto}</p>
                </li>
            ))}
        </ul>
    );
}
