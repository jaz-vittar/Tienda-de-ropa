import '../../styles/ui/imagenes-y-avatar.css';

// Foto con fondo de espera mientras no hay imagen
export default function ImagenProducto({ src, alt = '', proporcion = '3 / 4', className = '' }) {
    return (
        <div className={`imagen-producto ${className}`} style={{ aspectRatio: proporcion }}>
            {src && <img src={src} alt={alt} loading="lazy" />}
        </div>
    );
}
