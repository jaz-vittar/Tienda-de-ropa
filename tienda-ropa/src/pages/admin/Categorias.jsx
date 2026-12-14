import { useRef, useState } from 'react';
import Icono from '../../components/ui/Icono';
import Notificacion from '../../components/ui/Notificacion';
import EncabezadoPagina from '../../components/admin/EncabezadoPagina';
import SeccionAdmin from '../../components/admin/SeccionAdmin';
import ArbolCategorias from '../../components/admin/ArbolCategorias';
import FormCategoria from '../../components/admin/FormCategoria';
import { categoriasAdmin, mover } from '../../datos/admin';
import { admin, catalogo, useApi } from '../../api';
import { slugApi } from '../../utils/categoriasVisibles';
import '../../styles/admin/paginas/categorias.css';

// Las principales suman los productos de sus subcategorías
const conTotales = (arbol) => arbol.map((c) => (c.hijas.length ? { ...c, cantidad: c.hijas.reduce((s, h) => s + h.cantidad, 0) } : c));

// Busca una categoría (principal o subcategoría) por id
const buscar = (arbol, id) => arbol.flatMap((c) => [c, ...c.hijas]).find((c) => c.id === id);

// /admin/categorias
export default function Categorias() {
    const [arbol, setArbol] = useState(categoriasAdmin);
    const [elegida, setElegida] = useState('vestidos'); // id, o 'nueva'
    const [aviso, setAviso] = useState('');
    const refForm = useRef(null);

    // Activa o no: sale de la API (GET /categorias). Mientras se guarda un cambio, se muestra el nuevo valor.
    const enApi = useApi(() => catalogo.categorias(), []);
    const activas = new Map((enApi.datos ?? []).map((c) => [c.slug, c.activo]));
    const [cambiando, setCambiando] = useState({}); // slug -> valor que se está guardando
    const activa = (c) => cambiando[slugApi(c)] ?? activas.get(slugApi(c)) ?? c.activa;
    const arbolVisto = arbol.map((c) => ({ ...c, activa: activa(c), hijas: c.hijas.map((h) => ({ ...h, activa: activa(h) })) }));

    const categoria = elegida === 'nueva' ? null : buscar(arbolVisto, elegida);
    const todas = arbol.flatMap((c) => [c, ...c.hijas]);

    // En pantallas chicas el formulario queda abajo: lo acercamos
    const mostrarForm = (id) => {
        setElegida(id);
        if (window.matchMedia('(max-width: 1100px)').matches) {
            requestAnimationFrame(() => refForm.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        }
    };

    const ordenar = (padre, desde, hasta) => setArbol((a) => (padre
        ? a.map((c) => (c.id === padre ? { ...c, hijas: mover(c.hijas, desde, hasta) } : c))
        : mover(a, desde, hasta)));

    const guardar = (datos) => {
        const id = categoria?.id ?? `${datos.slug}-${Date.now()}`;
        setArbol((a) => {
            // la saco de donde esté y la vuelvo a poner bajo su padre (si cambió, va al final)
            const anterior = categoria ? buscar(a, categoria.id) : null;
            // (activa no sale del formulario: se cambia con su botón y puede haber cambiado después de abrirlo)
            const nueva = { ...anterior, ...datos, id, activa: anterior?.activa ?? true, hijas: anterior?.hijas ?? [], cantidad: anterior?.cantidad ?? 0 };
            const mismoLugar = anterior && (anterior.padre ?? '') === (datos.padre ?? '');
            let resultado;
            if (anterior && mismoLugar) {
                resultado = a.map((c) => (c.id === nueva.id
                    ? nueva
                    : { ...c, hijas: c.hijas.map((h) => (h.id === nueva.id ? nueva : h)) }));
            } else {
                resultado = a
                    .filter((c) => c.id !== nueva.id)
                    .map((c) => ({ ...c, hijas: c.hijas.filter((h) => h.id !== nueva.id) }));
                resultado = datos.padre
                    ? resultado.map((c) => (c.id === datos.padre ? { ...c, hijas: [...c.hijas, nueva] } : c))
                    : [...resultado, nueva];
            }
            return conTotales(resultado);
        });
        setElegida(id);
        setAviso(categoria ? `Guardamos "${datos.nombre}".` : `Creamos la categoría "${datos.nombre}".`);
    };

    const activar = async (nueva) => {
        const slug = slugApi(categoria);
        const { nombre } = categoria;
        if (!activas.has(slug)) {
            setAviso(['mujer', 'sale'].includes(slug)
                ? `"${nombre}" es una sección fija del menú: no se puede desactivar.`
                : `"${nombre}" todavía no está en la base: no se puede activar ni desactivar.`);
            return;
        }
        setCambiando((c) => ({ ...c, [slug]: nueva }));
        setAviso('Guardando…');
        try {
            await admin.activarCategoria(slug, nueva);
            enApi.recargar();
            setAviso(nueva
                ? `Guardado: "${nombre}" vuelve a verse en el menú de la tienda.`
                : `Guardado: "${nombre}" ya no se ve en el menú de la tienda. Sus productos siguen activos.`);
        } catch (error) {
            setCambiando((c) => ({ ...c, [slug]: !nueva }));
            setAviso(`No se pudo guardar: ${error.mensaje ?? 'probá de nuevo.'}`);
        }
    };

    const eliminar = () => {
        setArbol((a) => conTotales(a
            .filter((c) => c.id !== elegida)
            .map((c) => ({ ...c, hijas: c.hijas.filter((h) => h.id !== elegida) }))));
        setAviso(`Eliminamos "${categoria.nombre}".`);
        setElegida(arbol[0]?.id ?? 'nueva');
    };

    // Solo pueden ser padres las principales (y no ella misma)
    const padres = arbol.filter((c) => c.id !== categoria?.id).map((c) => ({ valor: c.id, texto: c.nombre }));
    const sePuedeBorrar = categoria && categoria.cantidad === 0 && categoria.hijas.length === 0;

    return (
        <div className="categorias-admin">
            <EncabezadoPagina seccion="Catálogo" titulo="Categorías">
                <button type="button" className="btn" onClick={() => mostrarForm('nueva')}>
                    <Icono nombre="mas" tamanio={16} /> Nueva categoría
                </button>
            </EncabezadoPagina>

            <div className="categorias-admin__grilla">
                <SeccionAdmin className="categorias-admin__arbol" aria-label="Árbol de categorías">
                    <ArbolCategorias
                        categorias={arbolVisto}
                        seleccionada={elegida}
                        onSeleccionar={(c) => mostrarForm(c.id)}
                        onMover={ordenar}
                    />
                    <p className="categorias-admin__nota">Arrastrá para cambiar el orden en el menú de la tienda.</p>
                </SeccionAdmin>

                <div ref={refForm} className="categorias-admin__form">
                    <SeccionAdmin>
                        <FormCategoria
                            key={elegida}
                            categoria={categoria ?? undefined}
                            padres={padres}
                            slugsUsados={todas.filter((c) => c.id !== categoria?.id).map((c) => c.slug)}
                            onGuardar={guardar}
                            onActivar={activar}
                            onEliminar={sePuedeBorrar ? eliminar : undefined}
                        />
                    </SeccionAdmin>
                </div>
            </div>

            <Notificacion visible={Boolean(aviso)} onCerrar={() => setAviso('')}>{aviso}</Notificacion>
        </div>
    );
}
