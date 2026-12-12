import '../../styles/admin/layout-admin.css';

// Bloque beige con título (Estado, Productos, Envíos, Datos generales...).
// extra: lo que va a la derecha del título (etiqueta, nota, badge)
export default function SeccionAdmin({ titulo, extra, as: Etiqueta = 'section', className = '', children, ...resto }) {
    return (
        <Etiqueta className={`seccion-admin ${className}`} {...resto}>
            {(titulo || extra) && (
                <div className="seccion-admin__cabecera">
                    {titulo && <h2 className="seccion-admin__titulo">{titulo}</h2>}
                    {extra}
                </div>
            )}
            {children}
        </Etiqueta>
    );
}
