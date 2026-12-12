// Quién puede entrar a cada parte del sitio (roles de docs/contrato-api.md).
// Se usa en las rutas (App.jsx) y en el menú del panel (SidebarAdmin).

// Al panel entran vendedora, admin y dueña (los clientes no)
export const rolesPanel = ['vendedora', 'admin', 'duena'];

// Secciones del panel que no son para todo el equipo.
// Las que no están acá (dashboard, productos, pedidos, devoluciones) las ve todo el panel.
export const rolesPorSeccion = {
    categorias: ['admin', 'duena'],
    clientes: ['admin', 'duena'],
    cupones: ['admin', 'duena'],
    contenido: ['admin', 'duena'],
    configuracion: ['admin', 'duena'],
    // Cambiar roles es solo de la dueña (PATCH /admin/usuarios/:id/rol)
    usuarios: ['duena'],
};

export const esDelPanel = (usuario) => rolesPanel.includes(usuario?.rol);

// puedeVer(usuario, 'cupones') -> true / false
export const puedeVer = (usuario, seccion) => {
    if (!esDelPanel(usuario)) return false;
    const roles = rolesPorSeccion[seccion];
    return !roles || roles.includes(usuario.rol);
};
