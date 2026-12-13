import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import BarraAnuncios from '../components/tienda/BarraAnuncios';
import Header from '../components/tienda/Header';
import MenuMobile from '../components/tienda/MenuMobile';
import BuscadorDesplegable from '../components/tienda/BuscadorDesplegable';
import BolsaLateral from '../components/tienda/BolsaLateral';
import Newsletter from '../components/tienda/Newsletter';
import Footer from '../components/tienda/Footer';
import { useBolsa } from '../hooks/useBolsa';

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
    // La bolsa es compartida por toda la app (ver context/BolsaProvider.jsx)
    const bolsa = useBolsa();

    // Cada página nueva arranca arriba de todo.
    // Para no saltar (ej: filtros que cambian la URL): navigate(url, { state: { mantenerScroll: true } })
    const { pathname, state } = useLocation();
    const mantenerScroll = Boolean(state?.mantenerScroll);
    useEffect(() => {
        if (!mantenerScroll) window.scrollTo(0, 0);
    }, [pathname, mantenerScroll]);

    const buscar = (texto) => navigate(`/buscar?q=${encodeURIComponent(texto)}`);

    return (
        <>
            <BarraAnuncios mensajes={anuncios} />
            {/* Todas las páginas usan el mismo header que el inicio (botón "Menú") */}
            <Header
                variante="menu"
                cantidadBolsa={bolsa.cantidad}
                onAbrirMenu={() => setMenuAbierto(true)}
                onAbrirBuscador={() => setBuscadorAbierto(true)}
                onAbrirBolsa={bolsa.abrir}
            />

            <main>
                {/* Las páginas pueden abrir el buscador con useOutletContext() (la bolsa, con useBolsa()) */}
                <Outlet context={{ abrirBuscador: () => setBuscadorAbierto(true) }} />
            </main>

            <Newsletter />
            <Footer />

            <MenuMobile
                abierto={menuAbierto}
                onCerrar={() => setMenuAbierto(false)}
                onBuscar={buscar}
                destacado={{ texto: 'Sastrería', to: '/sastreria', imagen: '/img/productos/sastreria/blazer-corvus/esmeralda-4.jpg' }}
            />
            <BuscadorDesplegable
                abierto={buscadorAbierto}
                onCerrar={() => setBuscadorAbierto(false)}
                onBuscar={buscar}
                populares={busquedasPopulares}
            />
            <BolsaLateral
                abierto={bolsa.abierta}
                onCerrar={bolsa.cerrar}
                items={bolsa.items}
                onCambiarCantidad={bolsa.cambiarCantidad}
                onEliminar={bolsa.eliminar}
            />
        </>
    );
}
