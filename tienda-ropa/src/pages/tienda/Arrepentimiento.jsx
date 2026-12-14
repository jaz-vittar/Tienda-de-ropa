import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Migas from '../../components/ui/Migas';
import Icono from '../../components/ui/Icono';
import PasosNumerados from '../../components/tienda/PasosNumerados';
import FormArrepentimiento from '../../components/tienda/FormArrepentimiento';
import '../../styles/paginas/arrepentimiento.css';

const pasos = [
    'Completá el formulario con tu número de pedido.',
    'Te mostramos el código de la solicitud: guardalo para cualquier consulta.',
    'Devolvés las prendas sin uso y con etiquetas.',
];

// /arrepentimiento  (con ?pedido=LU-000123 el número viene cargado)
export default function Arrepentimiento() {
    const [params] = useSearchParams();
    // null: todavía no se envió. Objeto: los datos de la solicitud enviada
    const [solicitud, setSolicitud] = useState(null);

    return (
        <div className="arrepentimiento contenedor">
            <Migas items={[{ texto: 'Inicio', to: '/' }, { texto: 'Ayuda', to: '/ayuda' }, { texto: 'Botón de arrepentimiento' }]} />

            <div className="arrepentimiento__grilla">
                <section className="arrepentimiento__info">
                    <h1 className="arrepentimiento__titulo">
                        Botón de <span className="cursiva">arrepentimiento</span>
                    </h1>
                    <p className="arrepentimiento__texto">
                        Podés cancelar tu compra dentro de los 10 días corridos desde que recibiste el pedido, sin
                        explicar el motivo. Te devolvemos el dinero por el mismo medio de pago.
                    </p>
                    <PasosNumerados pasos={pasos} />
                </section>

                {solicitud ? (
                    <section className="arrepentimiento__listo form-tarjeta" role="status">
                        <span className="arrepentimiento__check" aria-hidden="true">
                            <Icono nombre="check" tamanio={26} grosor={2} />
                        </span>
                        <h2 className="form-tarjeta__titulo">Recibimos tu solicitud</h2>
                        <p>
                            Registramos la cancelación del pedido <strong>{solicitud.pedido}</strong>. El código de la solicitud es{' '}
                            <strong>{solicitud.codigo}</strong>: guardalo para cualquier consulta.
                        </p>
                        <p className="arrepentimiento__nota">
                            El reintegro se hace por el mismo medio de pago y puede demorar hasta 10 días hábiles en verse reflejado.
                        </p>
                        <div className="arrepentimiento__acciones">
                            <Link to="/" className="btn">Volver a la tienda</Link>
                            <Link to="/ayuda" className="btn btn--contorno">Ir a ayuda</Link>
                        </div>
                    </section>
                ) : (
                    <FormArrepentimiento
                        pedidoInicial={params.get('pedido') ?? ''}
                        onEnviar={(datos) => {
                            // Código de la solicitud (ej. ARR-4821) para mostrar en pantalla
                            setSolicitud({ ...datos, codigo: `ARR-${String(Date.now()).slice(-4)}` });
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                    />
                )}
            </div>
        </div>
    );
}
