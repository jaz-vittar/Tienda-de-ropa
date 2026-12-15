import { useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import Icono from '../ui/Icono';
import { claveDia } from '../../utils/formato';
import '../../styles/admin/selector-fechas.css';

const deClave = (clave) => {
    const [a, m, d] = clave.split('-').map(Number);
    return new Date(a, m - 1, d);
};
const corta = (clave) => deClave(clave).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }).replace('.', '');
const diasSemana = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

// Días del mes para la grilla: arranca en lunes, con huecos al principio
function diasDelMes(anio, mes) {
    const huecos = (new Date(anio, mes, 1).getDay() + 6) % 7;
    const cantidad = new Date(anio, mes + 1, 0).getDate();
    return [...Array(huecos).fill(null), ...Array.from({ length: cantidad }, (_, i) => claveDia(new Date(anio, mes, i + 1)))];
}

// "Desde – Hasta" con un calendario propio: primer clic elige el desde, segundo el hasta.
// desde / hasta: 'AAAA-MM-DD' o ''.  onCambiar({ desde, hasta })
export default function SelectorFechas({ desde, hasta, onCambiar }) {
    const hoy = claveDia(new Date());
    const [abierto, setAbierto] = useState(false);
    const [mes, setMes] = useState(() => {
        const base = deClave(hasta || desde || hoy);
        return { anio: base.getFullYear(), mes: base.getMonth() };
    });
    const [encima, setEncima] = useState(null); // día con el mouse encima, para previsualizar el rango

    const elegir = (dia) => {
        if (!desde || hasta || dia < desde) {
            onCambiar({ desde: dia, hasta: '' });
        } else {
            onCambiar({ desde, hasta: dia });
            setAbierto(false);
        }
    };
    const atajo = (nuevoDesde, nuevoHasta) => {
        onCambiar({ desde: nuevoDesde, hasta: nuevoHasta });
        setAbierto(false);
    };
    const moverMes = (paso) => setMes(({ anio, mes: m }) => {
        const f = new Date(anio, m + paso, 1);
        return { anio: f.getFullYear(), mes: f.getMonth() };
    });

    // Hasta dónde se pinta el rango: el hasta elegido, o el día que se está por elegir
    const finRango = hasta || (desde && encima && encima > desde ? encima : '');
    const nombreMes = new Date(mes.anio, mes.mes, 1).toLocaleDateString('es-AR', { month: 'long' });
    const titulo = `${nombreMes[0].toUpperCase()}${nombreMes.slice(1)} ${mes.anio}`;
    const haceDias = (n) => claveDia(new Date(Date.now() - n * 864e5));
    const primeroDelMes = claveDia(new Date(new Date().getFullYear(), new Date().getMonth(), 1));

    return (
        <Dropdown show={abierto} onToggle={(nuevo) => setAbierto(nuevo)} autoClose="outside" className="selector-fechas">
            <Dropdown.Toggle as="button" type="button" className="selector-fechas__boton" aria-label="Elegir fechas">
                <Icono nombre="calendario" tamanio={18} />
                <span className="selector-fechas__parte">
                    <span className="selector-fechas__rotulo">Desde</span>
                    {desde ? corta(desde) : '—'}
                </span>
                <span className="selector-fechas__parte">
                    <span className="selector-fechas__rotulo">Hasta</span>
                    {hasta ? corta(hasta) : desde ? corta(desde) : '—'}
                </span>
            </Dropdown.Toggle>

            <Dropdown.Menu className="selector-fechas__menu">
                <div className="selector-fechas__mes">
                    <button type="button" className="icono" onClick={() => moverMes(-1)} aria-label="Mes anterior">
                        <Icono nombre="chevronIzq" tamanio={16} />
                    </button>
                    <p className="selector-fechas__titulo">{titulo}</p>
                    <button type="button" className="icono" onClick={() => moverMes(1)} aria-label="Mes siguiente">
                        <Icono nombre="chevronDer" tamanio={16} />
                    </button>
                </div>

                <div className="selector-fechas__grilla" onMouseLeave={() => setEncima(null)}>
                    {diasSemana.map((d, i) => <span key={i} className="selector-fechas__dia-semana" aria-hidden="true">{d}</span>)}
                    {diasDelMes(mes.anio, mes.mes).map((dia, i) => {
                        if (!dia) return <span key={`hueco-${i}`} />;
                        const extremo = dia === desde || dia === finRango;
                        const dentro = desde && finRango && dia > desde && dia < finRango;
                        return (
                            <button
                                key={dia}
                                type="button"
                                className={[
                                    'selector-fechas__dia',
                                    extremo && 'selector-fechas__dia--extremo',
                                    dentro && 'selector-fechas__dia--dentro',
                                    dia === hoy && 'selector-fechas__dia--hoy',
                                ].filter(Boolean).join(' ')}
                                disabled={dia > hoy}
                                aria-pressed={Boolean(extremo || dentro)}
                                aria-label={deClave(dia).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
                                onClick={() => elegir(dia)}
                                onMouseEnter={() => setEncima(dia)}
                            >
                                {Number(dia.slice(8))}
                            </button>
                        );
                    })}
                </div>

                <p className="selector-fechas__ayuda">
                    {!desde || hasta ? 'Tocá el primer día.' : 'Ahora tocá el último día (o el mismo, para un solo día).'}
                </p>

                <div className="selector-fechas__atajos">
                    <button type="button" className="chip" onClick={() => atajo(hoy, hoy)}>Hoy</button>
                    <button type="button" className="chip" onClick={() => atajo(haceDias(6), hoy)}>Últimos 7 días</button>
                    <button type="button" className="chip" onClick={() => atajo(primeroDelMes, hoy)}>Este mes</button>
                    {desde && <button type="button" className="chip" onClick={() => atajo('', '')}>Limpiar</button>}
                </div>
            </Dropdown.Menu>
        </Dropdown>
    );
}
