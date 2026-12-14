// Catálogo de ejemplo de la tienda (lo usan el listado, la búsqueda y la ficha de producto).
// Las fotos salen de datos/fotos.js (public/img/productos/<categoría>/<producto>/<color>-<número>).
import { fotos } from './fotos';

// Categorías: la clave es la URL (/vestidos). Las subcategorías van en /vestidos/midi
// Novedades y Sale no tienen productos propios: se arman con "nuevo" y "precioOferta"
export const categorias = {
    novedades: { titulo: 'Novedades', subcategorias: [] },
    mujer: { titulo: 'Mujer', subcategorias: [] }, // toda la ropa (la API la junta con categoria=mujer)
    vestidos: { titulo: 'Vestidos', subcategorias: ['Cortos', 'Midi', 'Largos', 'Fiesta', 'Monos'] },
    sastreria: { titulo: 'Sastrería', subcategorias: ['Blazers', 'Pantalones', 'Chalecos'] },
    tejidos: { titulo: 'Tejidos', subcategorias: ['Sweaters', 'Tops'] },
    camisas: { titulo: 'Camisas', subcategorias: [] },
    pantalones: { titulo: 'Pantalones', subcategorias: [] },
    polleras: { titulo: 'Polleras y skorts', subcategorias: ['Polleras', 'Skorts'] },
    accesorios: { titulo: 'Accesorios', subcategorias: ['Carteras', 'Bijou', 'Cinturones', 'Pañuelos', 'Gorras'] },
    sale: { titulo: 'Sale', subcategorias: [] },
    'mas-vendidos': { titulo: 'Más vendidos', subcategorias: [] },
};

// Las categorías de ropa que forman /mujer (todo menos accesorios)
export const categoriasMujer = ['vestidos', 'sastreria', 'tejidos', 'camisas', 'pantalones', 'polleras'];

// Color de cada muestra del selector de color
export const coloresHex = {
    Marfil: '#F3EEE3', Crudo: '#EDE6D6', Crema: '#F1E8D3', Blanco: '#FBFAF7', Arena: '#D9C7A3',
    Champagne: '#CDB58E', Camel: '#A8713F', Caramelo: '#8A5230', Tabaco: '#6B5138', Topo: '#8B6B5A',
    Chocolate: '#4A2C21', Bordó: '#5C1F2E', Ladrillo: '#8A3324', Rojo: '#B71C24', Coral: '#E9897E',
    Menta: '#CFD8CF', Esmeralda: '#0F4C3A', Celeste: '#BCD0E6', 'Azul francia': '#22409A', Navy: '#1C2A3F',
    Negro: '#1A1A1A', Gris: '#8E8C88', Plateado: '#C0C0C0', Dorado: '#C9A24A', Leopardo: '#9C7350',
};

const ropa = ['XS', 'S', 'M', 'L', 'XL'];
const unico = ['Único'];

// Los colores salen de las fotos: el primero es el principal (el de la tarjeta).
// imagenes: las fotos del color principal; fotos: las de cada color (la ficha cambia al elegir otro).
// agotado: no queda ningún talle (lleva el cartel "Agotado" en la tarjeta y en la ficha).
const p = (slug, nombre, categorias, subcategorias, tela, talles, precio, extra = {}) => {
    const porColor = fotos[slug];
    const colores = Object.keys(porColor);
    const imagenes = porColor[colores[0]];
    const producto = { slug, nombre, categorias, subcategorias, tela, color: colores[0], colores, talles, precio, imagen: imagenes[0], imagenes, fotos: porColor, ...extra };
    producto.agotado = talles.every((talle) => stockDeTalle(producto, talle) === 0);
    return producto;
};

// Campos opcionales en extra: nuevo, precioOferta, ultimasUnidades, sinStock, stock ({ talle: unidades }), descripcion
export const productos = [
    p('vestido-lucca', 'Vestido Lucca', ['vestidos'], ['cortos'], 'Lino', ropa, 159000, {
        nuevo: true,
        stock: { XS: 6, S: 2, M: 0, L: 5, XL: 4 },
        descripcion: 'Vestido corto sin mangas, con escote redondo y falda con pinzas que le dan vuelo. Tiene bolsillos laterales. La modelo mide 1,76 m y usa talle S.',
    }),
    p('vestido-nairobi', 'Vestido Nairobi', ['vestidos'], ['cortos'], 'Crepe', ['XS', 'S', 'M', 'L'], 149000),
    p('vestido-ronda', 'Vestido Ronda', ['vestidos'], ['midi'], 'Lino', ['S', 'M', 'L'], 189000, { nuevo: true }),
    p('vestido-jerico', 'Vestido Jericó', ['vestidos'], ['largos'], 'Punto', ['S', 'M', 'L'], 172000),
    p('vestido-kolding', 'Vestido Kolding', ['vestidos'], ['largos'], 'Crochet', ['S', 'M', 'L'], 198000, { nuevo: true }),
    p('vestido-crochet', 'Vestido crochet', ['vestidos'], ['cortos'], 'Algodón', ['S', 'M', 'L'], 165000, { precioOferta: 132000 }),
    p('vestido-cuadro-vichy', 'Vestido vichy', ['vestidos'], ['cortos'], 'Algodón', ['XS', 'S', 'M'], 139000, { ultimasUnidades: true }),
    p('vestido-elastico', 'Vestido elastizado', ['vestidos'], ['cortos'], 'Punto', ropa, 119000),
    p('vestido-halter', 'Vestido halter', ['vestidos'], ['largos', 'fiesta'], 'Satén', ['XS', 'S', 'M', 'L'], 225000, { nuevo: true }),
    p('vestido-asimetrico-satinado', 'Vestido asimétrico satinado', ['vestidos'], ['largos', 'fiesta'], 'Satén', ['S', 'M', 'L'], 210000, { precioOferta: 168000 }),
    p('mono-zinder', 'Mono Zinder', ['vestidos'], ['monos', 'fiesta'], 'Satén', ['S', 'M', 'L'], 219000),
    p('mono-largo-fajin', 'Mono largo con fajín', ['vestidos'], ['monos', 'fiesta'], 'Satén', ['S', 'M'], 205000, { sinStock: true }),

    p('blazer-corvus', 'Blazer Corvus', ['sastreria'], ['blazers'], 'Lana fría', ['XS', 'S', 'M', 'L'], 264000, { nuevo: true }),
    p('blazer-lagos', 'Blazer Lagos', ['sastreria'], ['blazers'], 'Crepe', ropa, 249000),
    p('blazer-most', 'Blazer Most', ['sastreria'], ['blazers'], 'Lana fría', ['S', 'M', 'L'], 258000, { ultimasUnidades: true }),
    p('chaleco-almere', 'Chaleco Almere', ['sastreria'], ['chalecos'], 'Lino', ['S', 'M', 'L'], 118000),
    p('chaleco-siena', 'Chaleco Siena', ['sastreria'], ['chalecos'], 'Lana fría', ['S', 'M', 'L'], 124000, { precioOferta: 99200 }),
    p('pantalon-corvus', 'Pantalón Corvus', ['sastreria', 'pantalones'], ['pantalones'], 'Lana fría', ['XS', 'S', 'M', 'L'], 172000, { nuevo: true }),
    p('pantalon-lagos', 'Pantalón Lagos', ['sastreria', 'pantalones'], ['pantalones'], 'Crepe', ropa, 168000),
    p('pantalon-zurich', 'Pantalón Zurich', ['sastreria', 'pantalones'], ['pantalones'], 'Lana fría', ['S', 'M', 'L'], 175000, { precioOferta: 140000 }),
    p('pantalon-acre', 'Pantalón Acre', ['pantalones'], [], 'Crepe', ['XS', 'S', 'M', 'L'], 158000),

    p('sweater-vito', 'Sweater Vito', ['tejidos'], ['sweaters'], 'Lana', ['S', 'M', 'L'], 132000, { nuevo: true }),
    p('top-riad', 'Top Riad', ['tejidos'], ['tops'], 'Crochet', ['S', 'M', 'L'], 89000),
    p('top-kumasi', 'Top Kumasi', ['tejidos'], ['tops'], 'Punto', ['S', 'M'], 79000, { precioOferta: 63200 }),

    p('camisa-kitty', 'Camisa Kitty', ['camisas'], [], 'Satén', ropa, 118000, { nuevo: true }),
    p('camisa-mendoza', 'Camisa Mendoza', ['camisas'], [], 'Satén', ['S', 'M', 'L'], 112000),
    p('camisa-mostar', 'Camisa Mostar', ['camisas'], [], 'Seda', ['S', 'M', 'L'], 128000, { ultimasUnidades: true }),
    p('camisa-perugia', 'Camisa Perugia', ['camisas'], [], 'Seda', ['S', 'M', 'L'], 124000, { precioOferta: 99200 }),

    p('pollera-taipei', 'Pollera Taipei', ['polleras'], ['polleras'], 'Satén', ['XS', 'S', 'M', 'L'], 146000, { nuevo: true }),
    p('pollera-corsetera', 'Pollera corsetera', ['polleras'], ['polleras'], 'Crepe', ['XS', 'S', 'M'], 99000),
    p('skort-courvus', 'Skort Courvus', ['polleras'], ['skorts'], 'Lino', ['S', 'M', 'L'], 92000),
    p('skort-dublin', 'Skort Dublín', ['polleras'], ['skorts'], 'Gamuza', ['XS', 'S', 'M'], 108000, { precioOferta: 86400 }),
    p('skort-kano', 'Skort Kano', ['polleras'], ['skorts'], 'Crepe', ['S', 'M', 'L'], 96000),

    p('bolso-hombro', 'Bolso de hombro', ['accesorios'], ['carteras'], 'Cuero', unico, 156000, { nuevo: true }),
    p('bolso-metalico', 'Bolso metálico', ['accesorios'], ['carteras'], 'Cuero', unico, 142000),
    p('bolso-mini', 'Bolso mini', ['accesorios'], ['carteras'], 'Cuero', unico, 118000),
    p('bolso-tachas', 'Bolso con tachas', ['accesorios'], ['carteras'], 'Cuero', unico, 164000, { precioOferta: 131200 }),
    p('aros-brillos', 'Aros brillos', ['accesorios'], ['bijou'], 'Bronce', unico, 34000, { nuevo: true }),
    p('aros-metalicos', 'Aros metálicos', ['accesorios'], ['bijou'], 'Metal', unico, 29000),
    p('pulseras-rigidas', 'Pulseras rígidas', ['accesorios'], ['bijou'], 'Resina', unico, 38000),
    p('cinto-elche', 'Cinto Elche', ['accesorios'], ['cinturones'], 'Cuero', unico, 46000),
    p('cinturon-cork', 'Cinturón Cork', ['accesorios'], ['cinturones'], 'Metal', unico, 42000, { precioOferta: 33600 }),
    p('panuelo-naxos', 'Pañuelo Naxos', ['accesorios'], ['panuelos'], 'Seda', unico, 36000),
    p('panuelo-salamanca', 'Pañuelo Salamanca', ['accesorios'], ['panuelos'], 'Seda', unico, 39000, { nuevo: true }),
    p('gorra-gatos', 'Gorra gatos', ['accesorios'], ['gorras'], 'Algodón', unico, 32000),
];

// Más vendidos (/mas-vendidos): lista de ejemplo, en orden
const masVendidos = [
    'sweater-vito', 'vestido-lucca', 'bolso-hombro', 'pantalon-lagos',
    'camisa-kitty', 'blazer-corvus', 'pollera-taipei', 'aros-brillos',
];

// Productos de una categoría (Novedades y Sale se arman solas)
export function productosDeCategoria(clave) {
    if (clave === 'novedades') return productos.filter((pr) => pr.nuevo);
    if (clave === 'mas-vendidos') return masVendidos.map((slug) => productos.find((pr) => pr.slug === slug));
    if (clave === 'sale') return productos.filter((pr) => pr.precioOferta);
    if (clave === 'mujer') return productos.filter((pr) => pr.categorias.some((c) => categoriasMujer.includes(c)));
    return productos.filter((pr) => pr.categorias.includes(clave));
}

export const buscarPorSlug = (slug) => productos.find((pr) => pr.slug === slug);

// Foto principal de un producto en un color (la de la tarjeta, la bolsa y los pedidos)
export const fotoDe = (slug, color) => {
    const producto = buscarPorSlug(slug);
    return producto?.fotos[color]?.[0] ?? producto?.imagen ?? null;
};

// Unidades de un talle. Si el producto no trae "stock", se arma un número fijo
// a partir del nombre (siempre da lo mismo, así la tienda y el panel coinciden).
export function stockDeTalle(producto, talle) {
    if (producto.stock?.[talle] != null) return producto.stock[talle];
    if (producto.sinStock) return 0;
    if (producto.ultimasUnidades) return 2;
    const semilla = [...`${producto.slug}${talle}`].reduce((suma, letra) => suma + letra.charCodeAt(0), 0);
    return [0, 3, 5, 8, 12][semilla % 5];
}
