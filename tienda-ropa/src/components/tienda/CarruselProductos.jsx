import { useRef } from 'react';
import { Link } from 'react-router-dom';
import Icono from '../ui/Icono';
import '../../styles/tienda/tarjeta-producto.css';

// Título + "Ver todo" + flechas, y una fila de tarjetas que se desliza.
// titulo acepta nodos: <>Recién <span className="cursiva">llegados</span></>
export default function CarruselProductos({ titulo, verTodo, textoVerTodo = 'Ver todo', children, className = '' }) {
    const pista = useRef(null);

    const mover = (direccion) => {
        const el = pista.current;
        if (el) el.scrollBy({ left: direccion * el.clientWidth * 0.8, behavior: 'smooth' });
    };

    return (
        <section className={`carrusel-productos ${className}`}>
            <div className="carrusel-productos__cabecera">
                <h2 className="carrusel-productos__titulo">{titulo}</h2>
                <div className="carrusel-productos__controles">
                    {verTodo && <Link to={verTodo} className="link-texto link-subrayado carrusel-productos__ver-todo">{textoVerTodo}</Link>}
                    <button type="button" className="icono carrusel-productos__flecha" onClick={() => mover(-1)} aria-label="Ver anteriores">
                        <Icono nombre="flechaIzq" tamanio={22} />
                    </button>
                    <button type="button" className="icono carrusel-productos__flecha" onClick={() => mover(1)} aria-label="Ver siguientes">
                        <Icono nombre="flechaDer" tamanio={22} />
                    </button>
                </div>
            </div>
            <div className="carrusel" ref={pista}>{children}</div>
        </section>
    );
}
