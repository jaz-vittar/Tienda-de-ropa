import '../../styles/tienda/ayuda.css';

// 1 Completá el formulario...  2 Te mandamos...  3 Devolvés...
export default function PasosNumerados({ pasos }) {
    return (
        <ol className="pasos-numerados">
            {pasos.map((paso, i) => (
                <li key={paso}>
                    <span className="pasos-numerados__numero" aria-hidden="true">{i + 1}</span>
                    <span>{paso}</span>
                </li>
            ))}
        </ol>
    );
}
