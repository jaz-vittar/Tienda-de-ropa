import Icono from '../ui/Icono';
import '../../styles/admin/dashboard.css';

// VENTAS $ 18,4 M  +14% vs. noviembre
// variacion: { texto, tipo: 'positiva' | 'negativa' }   destacada: valor en velvet
// Para ponerlas en fila usá un contenedor con la clase .grilla-metricas
export default function TarjetaMetrica({ etiqueta, valor, icono, variacion, destacada = false }) {
    return (
        <article className="tarjeta-metrica">
            <div className="tarjeta-metrica__cabecera">
                <p className="etiqueta">{etiqueta}</p>
                {icono && <Icono nombre={icono} />}
            </div>
            <p className={`tarjeta-metrica__valor ${destacada ? 'tarjeta-metrica__valor--velvet' : ''}`}>{valor}</p>
            {variacion && (
                <p className={`tarjeta-metrica__variacion tarjeta-metrica__variacion--${variacion.tipo ?? 'positiva'}`}>
                    {variacion.texto}
                </p>
            )}
        </article>
    );
}
