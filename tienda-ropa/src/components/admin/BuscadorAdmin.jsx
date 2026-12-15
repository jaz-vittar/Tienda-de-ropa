import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BuscadorPill from '../ui/BuscadorPill';
import ImagenProducto from '../ui/ImagenProducto';
import Icono from '../ui/Icono';
import { admin, textoEstado, useApi } from '../../api';
import { clientesAdmin } from '../../datos/admin';
import { useDemorado } from '../../hooks/useDemorado';
import { formatoPrecio, normalizar } from '../../utils/formato';
import { puedeVer } from '../../utils/permisos';
import '../../styles/admin/buscador-admin.css';

const cuantos = 4; // resultados por grupo

// Buscador general de la barra de arriba: mientras se escribe muestra los pedidos y productos
// (de la API) y los clientes que coinciden. Enter sigue llevando a la sección que corresponde.
export default function BuscadorAdmin({ usuario, onBuscar, className = '' }) {
    const navigate = useNavigate();
    const [valor, setValor] = useState('');
    const [abierto, setAbierto] = useState(false);
    const q = useDemorado(valor.trim(), 300);

    const pedidos = useApi(() => (q ? admin.pedidos({ q, porPagina: cuantos }) : Promise.resolve(null)), [q]);
    const productos = useApi(() => (q ? admin.productos({ q, porPagina: cuantos }) : Promise.resolve(null)), [q]);
    const verClientes = puedeVer(usuario, 'clientes');
    const texto = normalizar(q);
    const clientes = verClientes && q
        ? clientesAdmin.filter((c) => normalizar(`${c.nombre} ${c.email} ${c.dni}`).includes(texto)).slice(0, cuantos)
        : [];

    const ir = (destino) => {
        navigate(destino);
        setAbierto(false);
        setValor('');
    };

    const grupos = [
        {
            titulo: 'Pedidos',
            todos: `/admin/pedidos?q=${encodeURIComponent(q)}`,
            cargando: !pedidos.datos && !pedidos.error,
            items: (pedidos.datos?.pedidos ?? []).map((p) => ({
                id: `pedido-${p.id}`,
                texto: `#${p.numero} · ${p.cliente?.nombre ?? 'Sin nombre'}`,
                detalle: `${formatoPrecio(p.total)} · ${textoEstado(p.estado)}`,
                to: `/admin/pedidos/${p.numero}`,
            })),
        },
        {
            titulo: 'Productos',
            todos: `/admin/productos?q=${encodeURIComponent(q)}`,
            cargando: !productos.datos && !productos.error,
            items: (productos.datos?.productos ?? []).map((p) => ({
                id: `producto-${p.id}`,
                imagen: p.imagen,
                texto: p.nombre,
                detalle: `${p.categoria?.nombre ?? 'Sin categoría'} · ${formatoPrecio(p.precioOferta ?? p.precio)}${p.activo ? '' : ' · Inactivo'}`,
                to: `/admin/productos/${p.id}`,
            })),
        },
        verClientes && {
            titulo: 'Clientes',
            todos: `/admin/clientes?q=${encodeURIComponent(q)}`,
            cargando: false,
            items: clientes.map((c) => ({ id: `cliente-${c.id}`, texto: c.nombre, detalle: c.email, to: `/admin/clientes?id=${c.id}` })),
        },
    ].filter(Boolean);

    const hayResultados = grupos.some((g) => g.items.length > 0);
    const cargando = !q || grupos.some((g) => g.cargando);
    const mostrar = abierto && valor.trim();

    return (
        <div
            className={`buscador-admin ${className}`}
            onFocus={() => setAbierto(true)}
            // Se cierra al salir del buscador (salvo que el foco vaya a un resultado)
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setAbierto(false); }}
            onKeyDown={(e) => { if (e.key === 'Escape') setAbierto(false); }}
        >
            <BuscadorPill
                placeholder="Buscar pedidos, productos, clientes..."
                valor={valor}
                onCambiar={(v) => { setValor(v); setAbierto(true); }}
                onBuscar={(t) => { onBuscar?.(t); setAbierto(false); }}
            />

            {mostrar && (
                <div className="buscador-admin__panel" aria-live="polite">
                    {!hayResultados ? (
                        <p className="buscador-admin__mensaje">{cargando ? 'Buscando…' : `No encontramos nada con "${q}".`}</p>
                    ) : (
                        grupos.filter((g) => g.items.length > 0).map((g) => (
                            <section key={g.titulo} className="buscador-admin__grupo">
                                <div className="buscador-admin__cabecera">
                                    <p className="buscador-admin__titulo etiqueta">{g.titulo}</p>
                                    <button type="button" className="buscador-admin__todos" onClick={() => ir(g.todos)}>
                                        Ver todos <Icono nombre="flechaDer" tamanio={14} />
                                    </button>
                                </div>
                                <ul>
                                    {g.items.map((item) => (
                                        <li key={item.id}>
                                            <button type="button" className="buscador-admin__item" onClick={() => ir(item.to)}>
                                                {item.imagen !== undefined && <ImagenProducto src={item.imagen} />}
                                                <span>
                                                    <span className="buscador-admin__texto">{item.texto}</span>
                                                    <span className="buscador-admin__detalle">{item.detalle}</span>
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
