import { Offcanvas } from 'react-bootstrap';
import Icono from '../ui/Icono';
import '../../styles/tienda/listado-productos.css';

// Botón "Filtros (2)" que abre el panel
export function BotonFiltros({ cantidad = 0, onClick }) {
    return (
        <button type="button" className="boton-filtros link-texto link-subrayado" onClick={onClick}>
            <Icono nombre="filtro" tamanio={16} />
            Filtros{cantidad > 0 && ` (${cantidad})`}
        </button>
    );
}

// grupos: [{ clave: 'talle', titulo: 'Talle', opciones: ['XS', 'S', 'M'] }]
// seleccion: { talle: ['M'], tela: ['Lino'] }
export default function PanelFiltros({ abierto, onCerrar, grupos, seleccion, onCambiar, onLimpiar, resultados }) {
    const alternar = (clave, opcion) => {
        const actual = seleccion[clave] ?? [];
        const nueva = actual.includes(opcion) ? actual.filter((o) => o !== opcion) : [...actual, opcion];
        onCambiar({ ...seleccion, [clave]: nueva });
    };

    return (
        <Offcanvas show={abierto} onHide={onCerrar} placement="start" className="panel-filtros" aria-label="Filtros">
            <div className="panel-filtros__cabecera">
                <h2>Filtros</h2>
                <button type="button" className="icono" onClick={onCerrar} aria-label="Cerrar filtros">
                    <Icono nombre="cerrar" tamanio={22} />
                </button>
            </div>

            <div className="panel-filtros__cuerpo">
                {grupos.map((grupo) => (
                    <fieldset key={grupo.clave} className="panel-filtros__grupo">
                        <legend className="etiqueta">{grupo.titulo}</legend>
                        <div className="panel-filtros__opciones">
                            {grupo.opciones.map((opcion) => {
                                const elegida = (seleccion[grupo.clave] ?? []).includes(opcion);
                                return (
                                    <button
                                        key={opcion}
                                        type="button"
                                        className={`chip ${elegida ? 'chip--activo' : ''}`}
                                        aria-pressed={elegida}
                                        onClick={() => alternar(grupo.clave, opcion)}
                                    >
                                        {opcion}
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>
                ))}
            </div>

            <div className="panel-filtros__pie">
                <button type="button" className="btn btn--contorno" onClick={onLimpiar}>Limpiar</button>
                <button type="button" className="btn" onClick={onCerrar}>
                    {resultados != null ? `Ver ${resultados} prendas` : 'Ver prendas'}
                </button>
            </div>
        </Offcanvas>
    );
}
