import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icono from '../ui/Icono';
import Cantidad from '../ui/Cantidad';
import Precio from './Precio';
import SelectorColor from './SelectorColor';
import SelectorTalle from './SelectorTalle';
import DetallesProducto from './DetallesProducto';
import { formatoPrecio } from '../../utils/formato';
import '../../styles/tienda/detalle-producto.css';

// Columna derecha de la ficha.
// producto: { nombre, titulo (nodo opcional), nuevo, precio, precioOferta, colores: [{ nombre, hex }],
//             variantes: { Marfil: [{ talle, stock }] }, descripcion, composicion, detalles: [{ titulo, contenido }] }
// onColor: avisa el color elegido (la ficha lo usa para mostrar las fotos de ese color)
export default function InfoProducto({ producto, cuotas = 6, envioGratisDesde = 250000, favorito = false, onFavorito, onAgregar, onGuiaTalles, onColor }) {
    const [color, setColor] = useState(producto.colores[0]?.nombre);
    const [talle, setTalle] = useState(null);
    const [cantidad, setCantidad] = useState(1);

    const talles = producto.variantes[color] ?? [];
    // Tope de la cantidad: lo que queda del talle elegido
    const stockTalle = talles.find((t) => t.talle === talle)?.stock ?? Infinity;
    const precioFinal = producto.precioOferta ?? producto.precio;
    const secciones = producto.detalles ?? [
        { titulo: 'Descripción', contenido: producto.descripcion },
        { titulo: 'Composición y cuidados', contenido: producto.composicion },
        { titulo: 'Envíos y cambios', contenido: `Envío gratis desde ${formatoPrecio(envioGratisDesde)}. Tenés 30 días para cambiarlo.` },
    ];

    const cambiarColor = (nuevo) => {
        setColor(nuevo);
        onColor?.(nuevo);
        setTalle(null);
        setCantidad(1);
    };

    const cambiarTalle = (nuevo) => {
        setTalle(nuevo);
        setCantidad(1);
    };

    const agregar = () => onAgregar?.({ producto, color, talle, cantidad });

    return (
        <div className="info-producto">
            {producto.agotado
                ? <p className="etiqueta info-producto__eyebrow"><span className="badge badge--agotado">Agotado</span></p>
                : producto.nuevo && <p className="etiqueta info-producto__eyebrow">Nuevo</p>}
            <h1 className="info-producto__nombre">{producto.titulo ?? producto.nombre}</h1>

            <div className="info-producto__precios">
                <Precio precio={producto.precio} oferta={producto.precioOferta} className="info-producto__precio" />
                <p className="info-producto__cuotas">
                    {cuotas} cuotas sin interés de {formatoPrecio(precioFinal / cuotas)}
                </p>
                <p className="info-producto__impuestos">
                    Precio sin impuestos nacionales {formatoPrecio(precioFinal / 1.21)}
                </p>
            </div>

            <SelectorColor colores={producto.colores} valor={color} onCambiar={cambiarColor} />
            <SelectorTalle talles={talles} valor={talle} onCambiar={cambiarTalle} onGuiaTalles={onGuiaTalles} />

            <div className="info-producto__acciones">
                <Cantidad valor={cantidad} min={1} max={stockTalle} onCambiar={setCantidad} etiqueta="Cantidad" />
                <button type="button" className="btn info-producto__agregar" disabled={!talle || producto.agotado} onClick={agregar}>
                    {producto.agotado ? 'Agotado' : talle ? <><Icono nombre="bolsa" tamanio={16} />Agregar a la bolsa</> : 'Elegí un talle'}
                </button>
                {onFavorito && (
                    <button
                        type="button"
                        className={`btn btn--contorno info-producto__favorito ${favorito ? 'activo' : ''}`}
                        aria-pressed={favorito}
                        aria-label={favorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                        onClick={onFavorito}
                    >
                        <Icono nombre="corazon" />
                    </button>
                )}
            </div>

            <ul className="info-producto__envios">
                <li><Icono nombre="camion" tamanio={16} />Envío gratis desde {formatoPrecio(envioGratisDesde)}</li>
                <li>
                    <Icono nombre="local" tamanio={16} />
                    Retiro gratis en local · <Link to="/locales" className="link-subrayado">ver disponibilidad</Link>
                </li>
            </ul>

            <DetallesProducto secciones={secciones} />

            {/* Mobile: botón fijo abajo */}
            <div className="barra-agregar">
                <Cantidad valor={cantidad} min={1} max={stockTalle} onCambiar={setCantidad} etiqueta="Cantidad" />
                <button type="button" className="btn barra-agregar__boton" disabled={!talle || producto.agotado} onClick={agregar}>
                    {!producto.agotado && <Icono nombre="bolsa" tamanio={16} />}
                    {producto.agotado ? 'Agotado' : talle ? `Agregar · ${formatoPrecio(precioFinal * cantidad)}` : 'Elegí un talle'}
                </button>
            </div>
        </div>
    );
}
