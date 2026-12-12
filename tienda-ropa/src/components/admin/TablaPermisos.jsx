import Icono from '../ui/Icono';
import { useTablaAngosta } from '../../hooks/useTablaAngosta';
import '../../styles/admin/tablas.css';

// Qué puede hacer cada rol. roles: ['Dueña', 'Admin', 'Vendedora']
// permisos: [{ texto: 'Ver pedidos', roles: { Dueña: true, Admin: true, Vendedora: true } }]
// Si no entra, cada permiso es una tarjeta con un renglón por rol.
export default function TablaPermisos({ roles, permisos }) {
    const [ref, angosta] = useTablaAngosta();

    return (
        <div ref={ref} className={`tabla-admin tabla-permisos ${angosta ? 'tabla-admin--tarjetas' : ''}`}>
            <table>
                <caption className="visually-hidden">Permisos por rol</caption>
                <thead>
                    <tr>
                        <th scope="col">Permiso</th>
                        {roles.map((rol) => (
                            <th key={rol} scope="col" className="tabla-admin__celda--centro">{rol}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {permisos.map((permiso) => (
                        <tr key={permiso.texto}>
                            <th scope="row">{permiso.texto}</th>
                            {roles.map((rol) => (
                                <td key={rol} className="tabla-admin__celda--centro" data-etiqueta={rol}>
                                    {permiso.roles[rol] ? (
                                        <span className="tabla-permisos__si">
                                            <Icono nombre="check" tamanio={16} grosor={2} />
                                            <span className="visually-hidden">Sí</span>
                                        </span>
                                    ) : (
                                        <span className="tabla-permisos__no">
                                            <span aria-hidden="true">—</span>
                                            <span className="visually-hidden">No</span>
                                        </span>
                                    )}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
