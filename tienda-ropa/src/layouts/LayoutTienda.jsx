import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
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

const busquedasPopulares = ['Vestidos', 'Lino', 'Blazer', 'Sweater', 'Velvet'];

// Lo que comparten todas las páginas de la tienda. La página va en <Outlet />.
export default function LayoutTienda() {
    const navigate = useNavigate();

    const [menuAbierto, setMenuAbierto] = useState(false);
    const [buscadorAbierto, setBuscadorAbierto] = useState(false);
    const [bolsaAbierta, setBolsaAbierta] = useState(false);
    // TODO: la bolsa va a venir del back / de un contexto cuando esté el carrito
    const [itemsBolsa, setItemsBolsa] = useState([]);

    const cantidadBolsa = itemsBolsa.reduce((suma, item) => suma + item.cantidad, 0);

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
                <Outlet />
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
