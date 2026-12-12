import { useState } from 'react';
import Icono from '../../components/ui/Icono';
import Campo from '../../components/ui/Campo';
import EstadoBadge from '../../components/ui/EstadoBadge';
import Notificacion from '../../components/ui/Notificacion';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import SeccionAdmin from '../../components/admin/SeccionAdmin';
import TablaAdmin from '../../components/admin/TablaAdmin';
import TablaPermisos from '../../components/admin/TablaPermisos';
import ModalAdmin from '../../components/admin/ModalAdmin';
import { CeldaPersona } from '../../components/admin/CeldasTabla';
import { permisosRoles, usuariosAdmin } from '../../datos/admin';
import { nombresRoles } from '../../datos/usuarios';
import { rolesPanel } from '../../utils/permisos';
import { useSesion } from '../../hooks/useSesion';
import '../../styles/admin/paginas/usuarios.css';

// Roles del equipo (los del contrato, sin "cliente"): [{ valor: 'duena', texto: 'Dueña' }, ...]
const roles = [...rolesPanel].reverse().map((rol) => ({ valor: rol, texto: nombresRoles[rol] }));
const invitacionVacia = { nombre: '', email: '', rol: 'vendedora' };

// /admin/usuarios  (equipo, roles y permisos). Solo la ve la dueña.
export default function Usuarios() {
    const { usuario } = useSesion();
    const [usuarios, setUsuarios] = useState(usuariosAdmin);
    const [invitando, setInvitando] = useState(false);
    const [invitacion, setInvitacion] = useState(invitacionVacia);
    const [errores, setErrores] = useState({});
    const [aviso, setAviso] = useState('');

    const esYo = (u) => u.email === usuario.email;
    const duenas = usuarios.filter((u) => u.rol === 'duena' && u.activo).length;

    const actualizar = (id, cambios) => setUsuarios((lista) => lista.map((u) => (u.id === id ? { ...u, ...cambios } : u)));

    const cambiarRol = (u, rol) => {
        actualizar(u.id, { rol });
        setAviso(`${u.nombre} ahora es ${nombresRoles[rol]}.`);
    };

    const cambiarActivo = (u) => {
        actualizar(u.id, { activo: !u.activo });
        setAviso(u.activo ? `${u.nombre} ya no puede entrar al panel.` : `${u.nombre} puede volver a entrar al panel.`);
    };

    const invitar = () => {
        const e = {};
        if (!invitacion.nombre.trim()) e.nombre = 'Escribí el nombre.';
        if (!/^\S+@\S+\.\S+$/.test(invitacion.email)) e.email = 'Revisá el email.';
        else if (usuarios.some((u) => u.email === invitacion.email.trim().toLowerCase())) e.email = 'Esa persona ya está en el equipo.';
        setErrores(e);
        if (Object.keys(e).length) return;
        setUsuarios((lista) => [...lista, {
            id: `u-${Date.now()}`, nombre: invitacion.nombre.trim(), email: invitacion.email.trim().toLowerCase(),
            rol: invitacion.rol, ultimoIngreso: 'Invitación enviada', activo: true, invitado: true,
        }]);
        setAviso(`Le mandamos la invitación a ${invitacion.email.trim()}.`);
        setInvitando(false);
    };

    const columnas = [
        { clave: 'usuario', titulo: 'Usuario', render: (u) => <CeldaPersona nombre={u.nombre} detalle={u.email} /> },
        {
            clave: 'rol', titulo: 'Rol',
            render: (u) => (
                <div className="usuarios-admin__rol">
                    <Campo
                        tipo="select"
                        aria-label={`Rol de ${u.nombre}`}
                        opciones={roles}
                        value={u.rol}
                        onChange={(e) => cambiarRol(u, e.target.value)}
                        // No te podés sacar el rol de dueña a vos misma ni dejar la tienda sin dueña
                        disabled={!u.activo || (u.rol === 'duena' && (esYo(u) || duenas === 1))}
                    />
                </div>
            ),
        },
        { clave: 'ingreso', titulo: 'Último ingreso', render: (u) => u.ultimoIngreso },
        { clave: 'estado', titulo: 'Estado', render: (u) => <EstadoBadge estado={u.invitado ? 'Pendiente' : u.activo ? 'Activo' : 'Inactivo'} /> },
        {
            clave: 'acciones', titulo: <span className="visually-hidden">Acciones</span>, alinear: 'der',
            render: (u) => (esYo(u)
                ? <span className="usuarios-admin__vos">Vos</span>
                : (
                    <button type="button" className="btn btn--contorno btn--chico" onClick={() => cambiarActivo(u)}>
                        {u.activo ? 'Desactivar' : 'Reactivar'}
                    </button>
                )),
        },
    ];

    return (
        <div className="usuarios-admin">
            <EncabezadoPagina seccion="Equipo" titulo="Usuarios y roles">
                <button type="button" className="btn" onClick={() => { setInvitacion(invitacionVacia); setErrores({}); setInvitando(true); }}>
                    <Icono nombre="mas" tamanio={16} /> Invitar usuario
                </button>
            </EncabezadoPagina>

            <TablaAdmin
                titulo="Equipo"
                columnas={columnas}
                filas={usuarios}
                claseFila={(u) => (u.activo ? '' : 'tabla-admin__fila--apagada')}
            />

            <SeccionAdmin titulo="Qué puede hacer cada rol" className="usuarios-admin__permisos">
                <TablaPermisos roles={roles.map((r) => r.texto)} permisos={permisosRoles} />
            </SeccionAdmin>

            <ModalAdmin
                abierto={invitando}
                onCerrar={() => setInvitando(false)}
                titulo="Invitar usuario"
                onEnviar={invitar}
                acciones={(
                    <>
                        <button type="button" className="btn btn--contorno btn--chico" onClick={() => setInvitando(false)}>Cancelar</button>
                        <button type="submit" className="btn btn--chico">Mandar invitación</button>
                    </>
                )}
            >
                <p>Le llega un email para crear su contraseña. Entra por el mismo login de la tienda.</p>
                <Campo etiqueta="Nombre" value={invitacion.nombre} onChange={(e) => setInvitacion((i) => ({ ...i, nombre: e.target.value }))} error={errores.nombre} autoFocus />
                <Campo etiqueta="Email" tipo="email" value={invitacion.email} onChange={(e) => setInvitacion((i) => ({ ...i, email: e.target.value }))} error={errores.email} />
                <Campo etiqueta="Rol" tipo="select" opciones={roles} value={invitacion.rol} onChange={(e) => setInvitacion((i) => ({ ...i, rol: e.target.value }))} />
            </ModalAdmin>

            <Notificacion visible={Boolean(aviso)} onCerrar={() => setAviso('')}>{aviso}</Notificacion>
        </div>
    );
}
