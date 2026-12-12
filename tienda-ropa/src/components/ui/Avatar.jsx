import { iniciales } from '../../utils/formato';
import './Medios.css';

// Círculo con iniciales. tamanio: sm | md | lg   tono: crema | velvet
export default function Avatar({ nombre, tamanio = 'md', tono = 'crema' }) {
    return (
        <span className={`avatar avatar--${tamanio} avatar--${tono}`} aria-hidden="true">
            {iniciales(nombre)}
        </span>
    );
}
