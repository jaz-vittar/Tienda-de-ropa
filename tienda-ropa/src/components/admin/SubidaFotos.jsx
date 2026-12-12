import { useId, useState } from 'react';
import Icono from '../ui/Icono';
import '../../styles/admin/productos-categorias.css';

// Fotos del producto. La primera es la principal.
// fotos: [{ id, src }]   onAgregar(File[])   onQuitar(id)   onMover(id, -1 | 1)
export default function SubidaFotos({ fotos, onAgregar, onQuitar, onMover, maximo = 8 }) {
    const id = useId();
    const [arrastrando, setArrastrando] = useState(false);
    const lleno = fotos.length >= maximo;

    const recibir = (lista) => {
        const imagenes = Array.from(lista).filter((f) => f.type.startsWith('image/'));
        if (imagenes.length) onAgregar?.(imagenes.slice(0, maximo - fotos.length));
    };

    return (
        <div className="subida-fotos">
            <ul className="subida-fotos__grilla">
                {fotos.map((foto, i) => (
                    <li key={foto.id} className="subida-fotos__foto">
                        <img src={foto.src} alt={`Foto ${i + 1}`} />
                        {i === 0 && <span className="badge subida-fotos__principal">Principal</span>}
                        <div className="subida-fotos__acciones">
                            {onMover && (
                                <>
                                    <button type="button" onClick={() => onMover(foto.id, -1)} disabled={i === 0} aria-label={`Mover foto ${i + 1} antes`}>
                                        <Icono nombre="chevronIzq" tamanio={14} />
                                    </button>
                                    <button type="button" onClick={() => onMover(foto.id, 1)} disabled={i === fotos.length - 1} aria-label={`Mover foto ${i + 1} después`}>
                                        <Icono nombre="chevronDer" tamanio={14} />
                                    </button>
                                </>
                            )}
                            <button type="button" onClick={() => onQuitar?.(foto.id)} aria-label={`Quitar foto ${i + 1}`}>
                                <Icono nombre="papelera" tamanio={14} />
                            </button>
                        </div>
                    </li>
                ))}

                {!lleno && (
                    <li>
                        <label
                            htmlFor={id}
                            className={`subida-fotos__zona ${arrastrando ? 'subida-fotos__zona--activa' : ''}`}
                            onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
                            onDragLeave={() => setArrastrando(false)}
                            onDrop={(e) => { e.preventDefault(); setArrastrando(false); recibir(e.dataTransfer.files); }}
                        >
                            <Icono nombre="subir" tamanio={22} />
                            <span>Subir fotos</span>
                            <small>Arrastrá o hacé clic</small>
                        </label>
                        <input
                            id={id}
                            type="file"
                            accept="image/*"
                            multiple
                            className="visually-hidden"
                            onChange={(e) => { recibir(e.target.files); e.target.value = ''; }}
                        />
                    </li>
                )}
            </ul>
            <p className="subida-fotos__nota">
                JPG o PNG, proporción 2:3. {fotos.length}/{maximo} fotos.
            </p>
        </div>
    );
}
