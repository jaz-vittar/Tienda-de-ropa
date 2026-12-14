import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import Campo from '../../../components/ui/Campo';
import CampoContrasena from '../../../components/ui/CampoContrasena';
import Casilla from '../../../components/ui/Casilla';
import Aviso from '../../../components/ui/Aviso';
import { dniValido } from '../../../utils/datosCuenta';

const contrasenaVacia = { actual: '', nueva: '', repetir: '' };

export default function MisDatos() {
    const { usuario, setUsuario } = useOutletContext();
    const [datos, setDatos] = useState(usuario);
    // Al abrir la página Mi cuenta se pone al día con la sesión (puede llegar el DNI un momento después):
    // si el campo sigue vacío, lo completamos
    const [dniSesion, setDniSesion] = useState(usuario.dni);
    if (usuario.dni !== dniSesion) {
        setDniSesion(usuario.dni);
        if (usuario.dni && !datos.dni) setDatos((d) => ({ ...d, dni: usuario.dni }));
    }
    const [guardado, setGuardado] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const [errorGuardar, setErrorGuardar] = useState(null);
    const [errorDni, setErrorDni] = useState('');

    const [cambiandoContrasena, setCambiandoContrasena] = useState(false);
    const [contrasena, setContrasena] = useState(contrasenaVacia);
    const [errorContrasena, setErrorContrasena] = useState('');
    const [contrasenaOk, setContrasenaOk] = useState(false);

    const cambiar = (campo) => (e) => {
        const valor = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setDatos((d) => ({ ...d, [campo]: valor }));
        setGuardado(false);
        if (campo === 'dni') setErrorDni('');
    };

    // Nombre y teléfono se guardan en la base; DNI y novedades, en el navegador (setUsuario devuelve el error, o null)
    const guardar = async (e) => {
        e.preventDefault();
        if (datos.dni && !dniValido(datos.dni)) {
            setErrorDni('El DNI tiene 7 u 8 números, sin puntos.');
            return;
        }
        setGuardando(true);
        const error = await setUsuario(datos);
        setGuardando(false);
        setErrorGuardar(error);
        setGuardado(!error);
    };

    const cambiarContrasena = (e) => {
        e.preventDefault();
        if (contrasena.nueva.length < 8) {
            setErrorContrasena('La nueva contraseña tiene que tener al menos 8 caracteres.');
            return;
        }
        if (contrasena.nueva !== contrasena.repetir) {
            setErrorContrasena('Las contraseñas no coinciden.');
            return;
        }
        setErrorContrasena('');
        setContrasena(contrasenaVacia);
        setCambiandoContrasena(false);
        setContrasenaOk(true);
    };

    const escribirContrasena = (campo) => (e) => {
        setContrasena((c) => ({ ...c, [campo]: e.target.value }));
        setErrorContrasena('');
    };

    return (
        <section className="cuenta-tarjeta mis-datos" aria-labelledby="titulo-mis-datos">
            <h2 id="titulo-mis-datos" className="cuenta-titulo">Mis datos</h2>

            <form className="mis-datos__form" onSubmit={guardar}>
                {guardado && <Aviso tipo="exito" onCerrar={() => setGuardado(false)}>Guardamos tus datos.</Aviso>}
                {errorGuardar && <Aviso tipo="error" onCerrar={() => setErrorGuardar(null)}>{errorGuardar}</Aviso>}

                <div className="mis-datos__grilla">
                    <Campo etiqueta="Nombre" autoComplete="given-name" required value={datos.nombre} onChange={cambiar('nombre')} />
                    <Campo etiqueta="Apellido" autoComplete="family-name" required value={datos.apellido} onChange={cambiar('apellido')} />
                    <Campo etiqueta="Email" tipo="email" autoComplete="email" value={datos.email} readOnly ayuda="El email no se puede cambiar." />
                    <Campo etiqueta="Teléfono" tipo="tel" autoComplete="tel" value={datos.telefono} onChange={cambiar('telefono')} />
                    <Campo
                        etiqueta="DNI"
                        inputMode="numeric"
                        className="mis-datos__ancho"
                        maxLength={8}
                        value={datos.dni}
                        onChange={cambiar('dni')}
                        error={errorDni}
                        ayuda="Se completa solo cuando comprás con tu cuenta."
                    />
                </div>

                <Casilla etiqueta="Recibir novedades por email" checked={datos.novedades} onChange={cambiar('novedades')} />

                <div className="mis-datos__acciones">
                    <button type="submit" className="btn" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar cambios'}</button>
                    {!cambiandoContrasena && (
                        <button
                            type="button"
                            className="btn btn--contorno"
                            onClick={() => { setCambiandoContrasena(true); setContrasenaOk(false); }}
                        >
                            Cambiar contraseña
                        </button>
                    )}
                </div>
            </form>

            {contrasenaOk && <Aviso tipo="exito" onCerrar={() => setContrasenaOk(false)}>Cambiamos tu contraseña.</Aviso>}

            {cambiandoContrasena && (
                <form className="mis-datos__contrasena" onSubmit={cambiarContrasena} noValidate>
                    <h3 className="etiqueta cuenta-tarjeta__titulo">Cambiar contraseña</h3>
                    {errorContrasena && <Aviso tipo="error">{errorContrasena}</Aviso>}
                    <CampoContrasena etiqueta="Contraseña actual" autoComplete="current-password" value={contrasena.actual} onChange={escribirContrasena('actual')} />
                    <div className="mis-datos__grilla">
                        <CampoContrasena etiqueta="Nueva contraseña" autoComplete="new-password" value={contrasena.nueva} onChange={escribirContrasena('nueva')} />
                        <CampoContrasena etiqueta="Repetir nueva contraseña" autoComplete="new-password" value={contrasena.repetir} onChange={escribirContrasena('repetir')} />
                    </div>
                    <div className="mis-datos__acciones">
                        <button type="submit" className="btn">Guardar contraseña</button>
                        <button
                            type="button"
                            className="btn btn--contorno"
                            onClick={() => { setCambiandoContrasena(false); setContrasena(contrasenaVacia); setErrorContrasena(''); }}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}
