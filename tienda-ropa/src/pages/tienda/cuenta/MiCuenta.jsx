import { useState } from 'react';
import { Outlet, useMatch, useNavigate } from 'react-router-dom';
import Migas from '../../../components/ui/Migas';
import MenuCuenta from '../../../components/tienda/MenuCuenta';
import { useSesion } from '../../../hooks/useSesion';
import { cuenta, useApi } from '../../../api';
import { adaptarPedido } from '../../../utils/pedidosCliente';
import { guardarDatosCuenta, leerDatosCuenta } from '../../../utils/datosCuenta';
import '../../../styles/paginas/mi-cuenta.css';

// Nombre, email, teléfono y DNI salen de la sesión; novedades, de este navegador (utils/datosCuenta.js).
// La sesión guarda el nombre completo ("Camila Méndez"): acá se separa en nombre y apellido.
const datosDeCuenta = (usuario) => {
    const [nombre, ...apellido] = usuario.nombre.split(' ');
    const guardados = leerDatosCuenta(usuario);
    return {
        nombre,
        apellido: apellido.join(' '),
        email: usuario.email,
        telefono: usuario.telefono ?? '',
        dni: usuario.dni ?? '',
        novedades: guardados.novedades ?? true,
    };
};

// ──────────────────────────────────────────────────────────────────

// Estructura común de "Mi cuenta": saludo + menú a la izquierda + sección elegida a la derecha.
// Cada sección (Mis pedidos, Mis datos...) se muestra en <Outlet /> y recibe los datos por contexto.
export default function MiCuenta() {
    const navigate = useNavigate();
    const sesion = useSesion();
    const [usuario, setUsuario] = useState(() => datosDeCuenta(sesion.usuario));
    // Al abrir la página la sesión se pone al día con la API (puede llegar el DNI un momento después):
    // si el campo sigue vacío, lo completamos
    const [dniSesion, setDniSesion] = useState(sesion.usuario?.dni);
    if (sesion.usuario?.dni !== dniSesion) {
        setDniSesion(sesion.usuario?.dni);
        if (sesion.usuario?.dni && !usuario.dni) setUsuario((d) => ({ ...d, dni: sesion.usuario?.dni }));
    }
    // Pedidos de la cuenta (GET /cuenta/pedidos), del más nuevo al más viejo
    const respuesta = useApi(() => cuenta.pedidos(), []);
    const pedidos = (respuesta.datos ?? []).map(adaptarPedido);

    // "Mis datos": nombre, teléfono y DNI se guardan en la base (PUT /cuenta) y en la sesión, así se ven en todo el sitio.
    // Devuelve (promesa) el texto del error, o null si salió bien.
    const guardarDatos = async (datos) => {
        try {
            const { usuario: guardado } = await cuenta.guardarDatos({
                nombre: `${datos.nombre} ${datos.apellido}`.trim(),
                telefono: datos.telefono || null,
                dni: datos.dni,
            });
            guardarDatosCuenta(guardado, { novedades: datos.novedades });
            setUsuario({ ...datos, email: guardado.email });
            sesion.actualizarUsuario(guardado);
            return null;
        } catch (error) {
            return error.mensaje;
        }
    };

    // "Detalle de pedido" apunta al pedido abierto; si no hay ninguno abierto, al más reciente
    const detalleAbierto = useMatch('/cuenta/pedidos/:numero');
    const numeroDetalle = detalleAbierto?.params.numero ?? pedidos[0]?.numero;

    const links = [
        { texto: 'Mis pedidos', to: '/cuenta/pedidos', end: true },
        ...(numeroDetalle ? [{ texto: 'Detalle de pedido', to: `/cuenta/pedidos/${numeroDetalle}` }] : []),
        { texto: 'Mis datos', to: '/cuenta/datos' },
        { texto: 'Direcciones', to: '/cuenta/direcciones' },
        { texto: 'Favoritos', to: '/cuenta/favoritos' },
    ];

    const cerrarSesion = () => {
        sesion.salir();
        navigate('/', { replace: true });
    };

    return (
        <div className="mi-cuenta contenedor">
            <Migas items={[{ texto: 'Inicio', to: '/' }, { texto: 'Mi cuenta' }]} />
            <h1 className="mi-cuenta__saludo">Hola, {usuario.nombre}</h1>

            <div className="mi-cuenta__grilla">
                <MenuCuenta
                    usuario={{ nombre: `${usuario.nombre} ${usuario.apellido}`, email: usuario.email }}
                    links={links}
                    onCerrarSesion={cerrarSesion}
                />
                <div className="mi-cuenta__seccion">
                    <Outlet context={{ usuario, setUsuario: guardarDatos, pedidos, cargandoPedidos: !respuesta.datos && !respuesta.error, errorPedidos: respuesta.error, recargarPedidos: respuesta.recargar }} />
                </div>
            </div>
        </div>
    );
}
