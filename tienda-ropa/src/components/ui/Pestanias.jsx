import '../../styles/ui/navegacion.css';

// Grupo de opciones excluyentes.
// variante 'chips': filtros (Todos, Pagado 1, ...). 'segmento': Ingresar / Crear cuenta, Mujer / Accesorios / Sale.
// opciones: ['A', 'B'] o [{ valor, texto, cantidad }]
export default function Pestanias({ opciones, valor, onCambiar, variante = 'chips', etiqueta, desplazable = false, className = '' }) {
    return (
        <div
            className={`pestanias pestanias--${variante} ${desplazable ? 'pestanias--desplazable' : ''} ${className}`}
            role="group"
            aria-label={etiqueta}
        >
            {opciones.map((o) => {
                const op = typeof o === 'string' ? { valor: o, texto: o } : o;
                const activa = op.valor === valor;
                const clase = variante === 'chips'
                    ? `chip ${activa ? 'chip--activo' : ''}`
                    : `pestanias__opcion ${activa ? 'activa' : ''}`;
                return (
                    <button key={op.valor} type="button" className={clase} aria-pressed={activa} onClick={() => onCambiar?.(op.valor)}>
                        {op.texto}
                        {op.cantidad != null && <span className="pestanias__cantidad">{op.cantidad}</span>}
                    </button>
                );
            })}
        </div>
    );
}
