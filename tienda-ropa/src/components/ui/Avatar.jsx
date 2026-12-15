import { iniciales } from '../../utils/formato';
import '../../styles/ui/imagenes-y-avatar.css';

// Círculo con la foto o, si no hay, las iniciales. tamanio: xs | sm | md | lg   tono: crema | velvet
export default function Avatar({ nombre, foto, tamanio = 'md', tono = 'crema' }) {
    return (
        <span className={`avatar avatar--${tamanio} avatar--${tono}`} aria-hidden="true">
            {foto ? <img src={foto} alt="" className="avatar__foto" /> : iniciales(nombre)}
        </span>
    );
}
