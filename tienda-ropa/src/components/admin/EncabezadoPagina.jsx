import '../../styles/admin/layout-admin.css';

// CATÁLOGO / Productos  + botones a la derecha (children)
export default function EncabezadoPagina({ seccion, titulo, children }) {
    return (
        <div className="encabezado-pagina">
            <div>
                {seccion && <p className="etiqueta encabezado-pagina__seccion">{seccion}</p>}
                <h1 className="encabezado-pagina__titulo">{titulo}</h1>
            </div>
            {children && <div className="encabezado-pagina__acciones">{children}</div>}
        </div>
    );
}
