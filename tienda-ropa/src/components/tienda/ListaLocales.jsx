import Icono from '../ui/Icono';
import '../../styles/tienda/ayuda.css';

// locales: [{ nombre, direccion, horario }]
export default function ListaLocales({ locales, titulo = 'Locales' }) {
    return (
        <section className="lista-locales">
            <h2 className="etiqueta lista-locales__titulo">{titulo}</h2>
            <ul>
                {locales.map((local) => (
                    <li key={local.nombre}>
                        <Icono nombre="pin" tamanio={16} />
                        <div>
                            <p className="lista-locales__nombre">{local.nombre}</p>
                            <p className="lista-locales__direccion">{local.direccion} · {local.horario}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}
