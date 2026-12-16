import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Dropdown } from 'react-bootstrap';
import Avatar from '../ui/Avatar';
import Icono from '../ui/Icono';
import Notificacion from '../ui/Notificacion';
import { nombresRoles } from '../../datos/usuarios';
import { useFotoPerfil } from '../../utils/fotoPerfil';
import '../../styles/admin/layout-admin.css';

// Barra de arriba del panel: foto + nombre, con un menú para cambiar la foto, ir a Mis datos
// y cerrar sesión. Al lado, el botón de cerrar sesión a mano.
export default function PerfilAdmin({ usuario, onCerrarSesion }) {
    const { foto, guardar, borrar } = useFotoPerfil();
    const refArchivo = useRef(null);
    const [aviso, setAviso] = useState(null); // { tipo, texto }

    // Sube o quita la foto (PUT / DELETE /cuenta/foto) y avisa cómo salió
    const probar = async (accion, listo) => {
        setAviso({ tipo: 'info', texto: 'Guardando…' });
        try {
            await accion();
            setAviso({ tipo: 'exito', texto: listo });
        } catch (err) {
            setAviso({ tipo: 'error', texto: err.mensaje ?? err.message ?? 'No se pudo guardar la foto. Probá de nuevo.' });
        }
    };

    const elegirFoto = (e) => {
        const archivo = e.target.files?.[0];
        e.target.value = ''; // así se puede volver a elegir la misma
        if (archivo) probar(() => guardar(archivo), 'Guardamos tu foto.');
    };

    return (
        <>
            <Dropdown align="end">
                <Dropdown.Toggle as="button" type="button" className="perfil-admin__boton" aria-label={`Perfil de ${usuario.nombre}`}>
                    <Avatar nombre={usuario.nombre} foto={foto} tamanio="xs" tono="velvet" />
                    <span className="topbar-admin__texto perfil-admin__nombre">{usuario.nombre.split(' ')[0]}</span>
                    <Icono nombre="chevronAbajo" tamanio={14} />
                </Dropdown.Toggle>
                <Dropdown.Menu className="perfil-admin__menu">
                    <div className="perfil-admin__cabecera">
                        <Avatar nombre={usuario.nombre} foto={foto} tamanio="md" tono="velvet" />
                        <div>
                            <p className="perfil-admin__nombre-completo">{usuario.nombre}</p>
                            <p className="perfil-admin__dato">{usuario.email}</p>
                            <p className="perfil-admin__dato">{nombresRoles[usuario.rol] ?? usuario.rol}</p>
                        </div>
                    </div>
                    <Dropdown.Divider />
                    <Dropdown.Item as="button" onClick={() => refArchivo.current?.click()}>
                        <Icono nombre="imagen" tamanio={16} /> {foto ? 'Cambiar foto' : 'Subir foto'}
                    </Dropdown.Item>
                    {foto && (
                        <Dropdown.Item as="button" onClick={() => probar(borrar, 'Quitamos tu foto.')}>
                            <Icono nombre="papelera" tamanio={16} /> Quitar foto
                        </Dropdown.Item>
                    )}
                    <Dropdown.Item as={Link} to="/cuenta/datos">
                        <Icono nombre="usuario" tamanio={16} /> Mis datos
                    </Dropdown.Item>
                    <Dropdown.Divider />
                    <Dropdown.Item as="button" onClick={onCerrarSesion}>
                        <Icono nombre="salir" tamanio={16} /> Cerrar sesión
                    </Dropdown.Item>
                </Dropdown.Menu>
            </Dropdown>
            <input ref={refArchivo} type="file" accept="image/*" hidden onChange={elegirFoto} />

            <button type="button" className="topbar-admin__salir" onClick={onCerrarSesion} aria-label="Cerrar sesión" title="Cerrar sesión">
                <Icono nombre="salir" tamanio={15} />
                <span className="topbar-admin__texto">Cerrar sesión</span>
            </button>

            <Notificacion visible={Boolean(aviso)} onCerrar={() => setAviso(null)} tipo={aviso?.tipo}>{aviso?.texto}</Notificacion>
        </>
    );
}
