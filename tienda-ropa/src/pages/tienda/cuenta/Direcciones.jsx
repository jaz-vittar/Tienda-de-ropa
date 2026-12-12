import { useState } from 'react';
import Icono from '../../../components/ui/Icono';
import Campo from '../../../components/ui/Campo';
import Casilla from '../../../components/ui/Casilla';
import EstadoBadge from '../../../components/ui/EstadoBadge';

// TODO: reemplazar por las direcciones que devuelva el back
const direccionesEjemplo = [
    { id: 1, alias: 'Casa', calle: 'Av. Corrientes 1234, 5° B', ciudad: 'CABA', cp: '1043', principal: true },
    { id: 2, alias: 'Trabajo', calle: 'Florida 500, piso 3', ciudad: 'CABA', cp: '1005', principal: false },
];

const nueva = { alias: '', calle: '', ciudad: '', cp: '', principal: false };

// Formulario para agregar o editar
function FormDireccion({ inicial, onGuardar, onCancelar }) {
    const [datos, setDatos] = useState(inicial);
    const cambiar = (campo) => (e) => {
        const valor = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setDatos((d) => ({ ...d, [campo]: valor }));
    };

    return (
        <form className="cuenta-tarjeta direcciones__form" onSubmit={(e) => { e.preventDefault(); onGuardar(datos); }}>
            <h3 className="etiqueta cuenta-tarjeta__titulo">{inicial.id ? 'Editar dirección' : 'Nueva dirección'}</h3>
            <div className="mis-datos__grilla">
                <Campo etiqueta="Nombre" placeholder="Casa, Trabajo..." required value={datos.alias} onChange={cambiar('alias')} />
                <Campo etiqueta="Código postal" inputMode="numeric" autoComplete="postal-code" required value={datos.cp} onChange={cambiar('cp')} />
                <Campo etiqueta="Calle, número, piso y depto" autoComplete="street-address" className="mis-datos__ancho" required value={datos.calle} onChange={cambiar('calle')} />
                <Campo etiqueta="Ciudad" autoComplete="address-level2" className="mis-datos__ancho" required value={datos.ciudad} onChange={cambiar('ciudad')} />
            </div>
            <Casilla etiqueta="Usar como dirección principal" checked={datos.principal} onChange={cambiar('principal')} />
            <div className="mis-datos__acciones">
                <button type="submit" className="btn">Guardar dirección</button>
                <button type="button" className="btn btn--contorno" onClick={onCancelar}>Cancelar</button>
            </div>
        </form>
    );
}

export default function Direcciones() {
    const [direcciones, setDirecciones] = useState(direccionesEjemplo);
    // null: viendo la lista. Objeto: editando esa dirección (sin id = nueva)
    const [editando, setEditando] = useState(null);

    const guardar = (datos) => {
        // TODO: mandar al back
        setDirecciones((lista) => {
            const conId = datos.id ? datos : { ...datos, id: Date.now() };
            let nuevaLista = datos.id ? lista.map((d) => (d.id === datos.id ? conId : d)) : [...lista, conId];
            // Solo una principal; si no queda ninguna, la primera
            if (conId.principal) nuevaLista = nuevaLista.map((d) => ({ ...d, principal: d.id === conId.id }));
            if (!nuevaLista.some((d) => d.principal) && nuevaLista.length) nuevaLista[0] = { ...nuevaLista[0], principal: true };
            return nuevaLista;
        });
        setEditando(null);
    };

    const eliminar = (id) => {
        // TODO: avisar al back
        setDirecciones((lista) => {
            const resto = lista.filter((d) => d.id !== id);
            if (resto.length && !resto.some((d) => d.principal)) resto[0] = { ...resto[0], principal: true };
            return resto;
        });
    };

    return (
        <section className="direcciones" aria-labelledby="titulo-direcciones">
            <h2 id="titulo-direcciones" className="cuenta-titulo">Direcciones</h2>

            {editando ? (
                <FormDireccion inicial={editando} onGuardar={guardar} onCancelar={() => setEditando(null)} />
            ) : (
                <ul className="direcciones__grilla">
                    {direcciones.map((d) => (
                        <li key={d.id} className={`direcciones__tarjeta ${d.principal ? 'direcciones__tarjeta--principal' : ''}`}>
                            <div className="direcciones__cabecera">
                                <p className="etiqueta">{d.alias}</p>
                                {d.principal && <EstadoBadge estado="Principal" tono="crema" />}
                            </div>
                            <p className="direcciones__texto">{d.calle}<br />{d.ciudad} · {d.cp}</p>
                            <div className="direcciones__acciones">
                                <button type="button" className="btn btn--contorno btn--chico" onClick={() => setEditando(d)}>
                                    <Icono nombre="editar" tamanio={14} /> Editar
                                </button>
                                <button type="button" className="btn btn--contorno btn--chico" onClick={() => eliminar(d.id)}>
                                    <Icono nombre="papelera" tamanio={14} /> Eliminar
                                </button>
                            </div>
                        </li>
                    ))}
                    <li>
                        <button type="button" className="direcciones__agregar" onClick={() => setEditando({ ...nueva, principal: direcciones.length === 0 })}>
                            <Icono nombre="mas" tamanio={22} />
                            Agregar dirección
                        </button>
                    </li>
                </ul>
            )}
        </section>
    );
}
