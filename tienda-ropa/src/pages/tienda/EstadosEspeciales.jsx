import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import EstadoVacio from '../../components/ui/EstadoVacio';
import Aviso from '../../components/ui/Aviso';
import '../../styles/paginas/estados-especiales.css';

const avisosEjemplo = [
    { id: 1, tipo: 'exito', texto: 'Agregaste Vestido midi de lino (S) a tu bolsa.' },
    { id: 2, tipo: 'error', texto: 'No pudimos aplicar el cupón: venció el 30/11.' },
    { id: 3, tipo: 'info', texto: 'Durante el sale los envíos pueden demorar hasta 2 días más.' },
    { id: 4, tipo: 'alerta', texto: 'Quedan pocas unidades de este talle.' },
];

// /estados: todas las pantallas especiales juntas (404, estados vacíos, errores y avisos)
export default function EstadosEspeciales() {
    const { abrirBuscador } = useOutletContext();
    const [avisos, setAvisos] = useState(avisosEjemplo);
    const [avisoStock, setAvisoStock] = useState(false);

    const cerrarAviso = (id) => setAvisos((lista) => lista.filter((a) => a.id !== id));

    return (
        <div className="estados contenedor">
            <header className="estados__encabezado">
                <p className="etiqueta estados__eyebrow">Pantallas especiales</p>
                <h1 className="estados__titulo">Estados vacíos, errores y avisos</h1>
            </header>

            <div className="estados__404">
                <EstadoVacio
                    codigo="404"
                    grande
                    titulo="Esta página se fue de viaje"
                    texto="El link no existe o el producto ya no está disponible."
                >
                    <Link to="/" className="btn">Ir al inicio</Link>
                    <button type="button" className="btn btn--contorno" onClick={abrirBuscador}>Buscar</button>
                </EstadoVacio>
            </div>

            <div className="estados__grilla">
                <EstadoVacio icono="bolsa" titulo="Tu bolsa está vacía" texto="Guardá lo que te guste y volvé cuando quieras.">
                    <Link to="/novedades" className="btn">Ver novedades</Link>
                </EstadoVacio>

                <EstadoVacio icono="buscar" titulo="Sin resultados" texto="No encontramos “vestido lila”. Probá con otra palabra o quitá filtros.">
                    <Link to="/buscar" className="btn btn--contorno">Quitar filtros</Link>
                </EstadoVacio>

                <EstadoVacio icono="corazon" titulo="Todavía no hay favoritos" texto="Tocá el corazón de cualquier prenda para guardarla acá.">
                    <Link to="/novedades" className="btn">Explorar</Link>
                </EstadoVacio>

                <EstadoVacio icono="tarjeta" tono="error" titulo="El pago no se aprobó" texto="Tu tarjeta rechazó la operación. No se hizo ningún cobro.">
                    <Link to="/checkout" className="btn">Reintentar</Link>
                    <Link to="/checkout" className="btn btn--contorno">Otro medio</Link>
                </EstadoVacio>

                <EstadoVacio
                    icono="caja"
                    titulo="Producto sin stock"
                    texto={avisoStock ? 'Listo, te vamos a escribir apenas vuelva tu talle.' : 'Te avisamos por email cuando vuelva tu talle.'}
                >
                    {!avisoStock && (
                        <button type="button" className="btn" onClick={() => setAvisoStock(true)}>Avisarme</button>
                    )}
                </EstadoVacio>

                <EstadoVacio icono="mail" titulo="Revisá tu email" texto="Te mandamos un link para crear una contraseña nueva.">
                    <Link to="/ingresar" className="btn btn--contorno">Volver a ingresar</Link>
                </EstadoVacio>
            </div>

            <section className="estados__avisos" aria-labelledby="titulo-avisos">
                <h2 id="titulo-avisos" className="etiqueta estados__subtitulo">Avisos</h2>
                {avisos.map((aviso) => (
                    <Aviso key={aviso.id} tipo={aviso.tipo} onCerrar={() => cerrarAviso(aviso.id)}>
                        {aviso.texto}
                    </Aviso>
                ))}
                {avisos.length === 0 && (
                    <button type="button" className="link-subrayado estados__restaurar" onClick={() => setAvisos(avisosEjemplo)}>
                        Mostrar los avisos de nuevo
                    </button>
                )}
            </section>
        </div>
    );
}
