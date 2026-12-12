import { useId, useState } from 'react';
import '../../styles/tienda/footer.css';

export default function Newsletter({ onSuscribir }) {
    const id = useId();
    const [email, setEmail] = useState('');
    const [enviado, setEnviado] = useState(false);

    const enviar = (e) => {
        e.preventDefault();
        onSuscribir?.(email);
        setEnviado(true);
        setEmail('');
    };

    return (
        <section className="newsletter">
            <div className="contenedor newsletter__contenido">
                <div>
                    <p className="etiqueta newsletter__eyebrow">Newsletter</p>
                    <h2 className="newsletter__titulo">Enterate <span className="cursiva">primero</span></h2>
                    <p className="newsletter__texto">Lanzamientos, preventas y un 10% en tu primera compra.</p>
                </div>
                <form className="newsletter__form" onSubmit={enviar}>
                    <label htmlFor={id} className="visually-hidden">Tu email</label>
                    <input
                        id={id}
                        type="email"
                        required
                        className="input"
                        placeholder="tu@email.com"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setEnviado(false); }}
                    />
                    <button type="submit" className="btn">Suscribirme</button>
                    {enviado && <p className="newsletter__ok" role="status">¡Listo! Te sumamos a la lista.</p>}
                </form>
            </div>
        </section>
    );
}
