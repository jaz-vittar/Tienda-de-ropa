import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import BarraAnuncios from '../components/tienda/BarraAnuncios';
import Header from '../components/tienda/Header';
import MenuMobile from '../components/tienda/MenuMobile';
import BuscadorDesplegable from '../components/tienda/BuscadorDesplegable';
import BolsaLateral from '../components/tienda/BolsaLateral';
import Newsletter from '../components/tienda/Newsletter';
import Footer from '../components/tienda/Footer';

const anuncios = [
    '3 y 6 cuotas sin interés',
    'Envío gratis desde $ 250.000',
    'Cambios hasta 30 días',
    'Retiro gratis en local',
];

const busquedasPopulares = ['Lino', 'Vestido', 'Blazer', 'Velvet', 'Sandalias'];

// Lo que comparten todas las páginas de la tienda. La página va en <Outlet />.
export default function LayoutTienda() {
    const navigate = useNavigate();

    const [menuAbierto, setMenuAbierto] = useState(false);
    const [buscadorAbierto, setBuscadorAbierto] = useState(false);
    const [bolsaAbierta, setBolsaAbierta] = useState(false);
    // Prendas de la bolsa (se llenan con "Agregar a la bolsa" en la ficha de producto)
    const [itemsBolsa, setItemsBolsa] = useState([]);

    // Cada página nueva arranca arriba de todo.
    // Para no saltar (ej: filtros que cambian la URL): navigate(url, { state: { mantenerScroll: true } })
    const { pathname, state } = useLocation();
    const mantenerScroll = Boolean(state?.mantenerScroll);
    useEffect(() => {
        if (!mantenerScroll) window.scrollTo(0, 0);
    }, [pathname, mantenerScroll]);

    const cantidadBolsa = itemsBolsa.reduce((suma, item) => suma + item.cantidad, 0);

    // Desde la ficha: si ya está la misma prenda (mismo color y talle) suma una, si no la agrega. Después abre la bolsa.
    const agregarABolsa = (nuevo) => {
        setItemsBolsa((items) => {
            const existe = items.find((i) => i.id === nuevo.id);
            if (!existe) return [...items, { ...nuevo, cantidad: 1 }];
            return items.map((i) => (i.id === nuevo.id ? { ...i, cantidad: Math.min(i.cantidad + 1, i.stock ?? Infinity) } : i));
        });
        setBolsaAbierta(true);
    };

    const buscar = (texto) => navigate(`/buscar?q=${encodeURIComponent(texto)}`);

    return (
        <>
            <BarraAnuncios mensajes={anuncios} />
            {/* Todas las páginas usan el mismo header que el inicio (botón "Menú") */}
            <Header
                variante="menu"
                cantidadBolsa={cantidadBolsa}
                onAbrirMenu={() => setMenuAbierto(true)}
                onAbrirBuscador={() => setBuscadorAbierto(true)}
                onAbrirBolsa={() => setBolsaAbierta(true)}
            />

            <main>
                {/* Las páginas pueden abrir el buscador o la bolsa, y agregar prendas, con useOutletContext() */}
                <Outlet context={{ abrirBuscador: () => setBuscadorAbierto(true), abrirBolsa: () => setBolsaAbierta(true), agregarABolsa }} />
            </main>

            <Newsletter />
            <Footer />

            <MenuMobile
                abierto={menuAbierto}
                onCerrar={() => setMenuAbierto(false)}
                onBuscar={buscar}
                destacado={{ texto: 'Sastrería', to: '/sastreria', imagen: null }}
            />
            <BuscadorDesplegable
                abierto={buscadorAbierto}
                onCerrar={() => setBuscadorAbierto(false)}
                onBuscar={buscar}
                populares={busquedasPopulares}
            />
            <BolsaLateral
                abierto={bolsaAbierta}
                onCerrar={() => setBolsaAbierta(false)}
                items={itemsBolsa}
                onCambiarCantidad={(id, cantidad) => setItemsBolsa((items) => items.map((i) => (i.id === id ? { ...i, cantidad } : i)))}
                onEliminar={(id) => setItemsBolsa((items) => items.filter((i) => i.id !== id))}
            />
        </>
    );
}
