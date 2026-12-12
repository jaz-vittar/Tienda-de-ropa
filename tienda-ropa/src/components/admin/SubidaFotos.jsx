import { useId, useState } from 'react';
import Icono from '../ui/Icono';
import ImagenProducto from '../ui/ImagenProducto';
import '../../styles/admin/productos-categorias.css';

// Fotos del producto. La primera es la principal. Se ordenan arrastrando
// (o con las flechas del teclado sobre el botón de arrastre).
// fotos: [{ id, src, color }]  (src en null: recuadro de espera)
// onAgregar(File[])   onQuitar(id)   onMover(desde, hasta)
export default function SubidaFotos({ fotos, onAgregar, onQuitar, onMover, maximo = 8 }) {
    const id = useId();
    const [arrastrando, setArrastrando] = useState(false);
    const [moviendo, setMoviendo] = useState(null); // índice de la foto que se arrastra
    const lleno = fotos.length >= maximo;

    const recibir = (lista) => {
        const imagenes = Array.from(lista).filter((f) => f.type.startsWith('image/'));
        if (imagenes.length) onAgregar?.(imagenes.slice(0, maximo - fotos.length));
    };

    const conTeclado = (e, i) => {
        const destino = { ArrowLeft: i - 1, ArrowRight: i + 1 }[e.key];
        if (destino == null || destino < 0 || destino >= fotos.length) return;
        e.preventDefault();
        onMover?.(i, destino);
        // el foco sigue a la foto movida
        requestAnimationFrame(() => e.currentTarget.closest('ul')?.children[destino]?.querySelector('.subida-fotos__mover')?.focus());
    };

    return (
        <ul className="subida-fotos">
            {fotos.map((foto, i) => (
                <li
                    key={foto.id}
                    className={`subida-fotos__foto ${i === 0 ? 'subida-fotos__foto--principal' : ''} ${moviendo === i ? 'subida-fotos__foto--moviendo' : ''}`}
                    draggable
                    onDragStart={(e) => { setMoviendo(i); e.dataTransfer.effectAllowed = 'move'; }}
                    onDragOver={(e) => { if (moviendo !== null) e.preventDefault(); }}
                    onDrop={(e) => { e.preventDefault(); if (moviendo !== null && moviendo !== i) onMover?.(moviendo, i); setMoviendo(null); }}
                    onDragEnd={() => setMoviendo(null)}
                >
                    {foto.src
                        ? <img src={foto.src} alt={`Foto ${i + 1}`} />
                        : <ImagenProducto proporcion="auto" className="subida-fotos__espera" />}
                    {i === 0 && <span className="subida-fotos__principal">Principal</span>}
                    <div className="subida-fotos__acciones">
                        <button
                            type="button"
                            className="subida-fotos__mover"
                            onKeyDown={(e) => conTeclado(e, i)}
                            aria-label={`Foto ${i + 1} de ${fotos.length}. Arrastrá o usá las flechas para moverla`}
                        >
                            <Icono nombre="arrastrar" tamanio={14} />
                        </button>
                        <button type="button" onClick={() => onQuitar?.(foto.id)} aria-label={`Quitar foto ${i + 1}`}>
                            <Icono nombre="papelera" tamanio={14} />
                        </button>
                    </div>
                    {foto.color && <span className="subida-fotos__color">{foto.color}</span>}
                </li>
            ))}

            {!lleno && (
                <li className="subida-fotos__subir">
                    <label
                        htmlFor={id}
                        className={`subida-fotos__zona ${arrastrando ? 'subida-fotos__zona--activa' : ''}`}
                        onDragOver={(e) => { if (moviendo === null) { e.preventDefault(); setArrastrando(true); } }}
                        onDragLeave={() => setArrastrando(false)}
                        onDrop={(e) => { e.preventDefault(); setArrastrando(false); recibir(e.dataTransfer.files); }}
                    >
                        <Icono nombre="subir" tamanio={22} />
                        <span>Subir fotos</span>
                        <small>JPG, PNG o WEBP · 5 MB</small>
                    </label>
                    <input
                        id={id}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        className="visually-hidden"
                        onChange={(e) => { recibir(e.target.files); e.target.value = ''; }}
                    />
                </li>
            )}
        </ul>
    );
}
