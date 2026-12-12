import { Modal } from 'react-bootstrap';
import Icono from '../ui/Icono';
import '../../styles/tienda/detalle-producto.css';

// Medidas en centímetros (de ejemplo)
const medidasRopa = [
    { talle: 'XS', busto: '80-84', cintura: '62-66', cadera: '88-92' },
    { talle: 'S', busto: '84-88', cintura: '66-70', cadera: '92-96' },
    { talle: 'M', busto: '88-92', cintura: '70-74', cadera: '96-100' },
    { talle: 'L', busto: '92-98', cintura: '74-80', cadera: '100-106' },
    { talle: 'XL', busto: '98-104', cintura: '80-86', cadera: '106-112' },
];

const medidasCalzado = [
    { talle: '36', largo: '23' },
    { talle: '37', largo: '23,7' },
    { talle: '38', largo: '24,3' },
    { talle: '39', largo: '25' },
    { talle: '40', largo: '25,7' },
];

// tipo: 'ropa' | 'calzado'
export default function GuiaTalles({ abierta, onCerrar, tipo = 'ropa' }) {
    const calzado = tipo === 'calzado';

    return (
        <Modal show={abierta} onHide={onCerrar} centered className="guia-talles" aria-labelledby="titulo-guia-talles">
            <div className="guia-talles__cabecera">
                <h2 id="titulo-guia-talles" className="guia-talles__titulo">Guía de <span className="cursiva">talles</span></h2>
                <button type="button" className="icono" onClick={onCerrar} aria-label="Cerrar guía de talles">
                    <Icono nombre="cerrar" tamanio={22} />
                </button>
            </div>

            <div className="guia-talles__cuerpo">
                <table className="guia-talles__tabla">
                    <caption className="visually-hidden">Medidas en centímetros</caption>
                    <thead>
                        <tr>
                            <th scope="col">Talle</th>
                            {calzado ? <th scope="col">Largo del pie</th> : <><th scope="col">Busto</th><th scope="col">Cintura</th><th scope="col">Cadera</th></>}
                        </tr>
                    </thead>
                    <tbody>
                        {calzado
                            ? medidasCalzado.map((m) => (
                                <tr key={m.talle}><th scope="row">{m.talle}</th><td>{m.largo}</td></tr>
                            ))
                            : medidasRopa.map((m) => (
                                <tr key={m.talle}><th scope="row">{m.talle}</th><td>{m.busto}</td><td>{m.cintura}</td><td>{m.cadera}</td></tr>
                            ))}
                    </tbody>
                </table>
                <p className="guia-talles__nota">
                    Medidas en centímetros. {calzado
                        ? 'Medí tu pie desde el talón hasta el dedo más largo.'
                        : 'Si estás entre dos talles, te recomendamos elegir el más grande.'}
                </p>
            </div>
        </Modal>
    );
}
