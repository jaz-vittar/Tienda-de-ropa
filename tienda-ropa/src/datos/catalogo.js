// Catálogo de ejemplo de la tienda (lo usan el listado, la búsqueda y la ficha de producto).
// imagen / imagenes en null: se ven los recuadros de espera hasta tener las fotos reales.

// Categorías: la clave es la URL (/vestidos). Las subcategorías van en /vestidos/midi
// Novedades y Sale no tienen productos propios: se arman con "nuevo" y "precioOferta"
export const categorias = {
    novedades: { titulo: 'Novedades', subcategorias: [] },
    vestidos: { titulo: 'Vestidos', subcategorias: ['Midi', 'Largos', 'Cortos', 'Fiesta', 'Lino', 'Monos'] },
    sastreria: { titulo: 'Sastrería', subcategorias: ['Blazers', 'Pantalones', 'Chalecos'] },
    tejidos: { titulo: 'Tejidos', subcategorias: ['Sweaters', 'Cardigans'] },
    camisas: { titulo: 'Camisas', subcategorias: [] },
    pantalones: { titulo: 'Pantalones', subcategorias: [] },
    accesorios: { titulo: 'Accesorios', subcategorias: ['Carteras', 'Calzado', 'Bijou', 'Sombreros'] },
    sale: { titulo: 'Sale', subcategorias: [] },
    'mas-vendidos': { titulo: 'Más vendidos', subcategorias: [] },
};

// Color de cada muestra del selector de color
export const coloresHex = {
    Marfil: '#F3EEE3', Crudo: '#EDE6D6', Crema: '#F1E8D3', Blanco: '#FBFAF7', Arena: '#D9C7A3',
    Bordó: '#5C1F2E', Rosa: '#E6B8B4', Salvia: '#9CA88C', Verde: '#5F6F52', Azul: '#8FA3C0',
    Navy: '#1C2A3F', Negro: '#1A1A1A', Gris: '#9A9690', Suela: '#8A5A3B', Dorado: '#C9A24A', Natural: '#D8C39A',
};

// color: el color principal (el de la foto de la tarjeta). colores: todos en los que viene.
const p = (slug, nombre, categorias, subcategorias, tela, color, talles, precio, extra = {}) =>
    ({ slug, nombre, categorias, subcategorias, tela, color, colores: [color], talles, precio, imagen: null, imagenes: [null, null, null, null], ...extra });

// Campos opcionales en extra: nuevo, precioOferta, ultimasUnidades, sinStock,
// colores (si viene en más de un color), stock ({ talle: unidades }), descripcion
export const productos = [
    p('vestido-midi-de-lino', 'Vestido midi de lino', ['vestidos'], ['midi', 'lino'], 'Lino', 'Marfil', ['XS', 'S', 'M', 'L', 'XL'], 189000, {
        nuevo: true,
        colores: ['Marfil', 'Bordó'],
        stock: { XS: 6, S: 2, M: 0, L: 5, XL: 4 },
        descripcion: 'Vestido midi de lino con breteles regulables, escote recto y falda amplia con bolsillos. La modelo mide 1,76 m y usa talle S.',
    }),
    p('vestido-midi-velvet', 'Vestido midi velvet', ['vestidos'], ['midi', 'fiesta'], 'Velvet', 'Bordó', ['XS', 'S', 'M'], 205000, { nuevo: true }),
    p('vestido-slip-cream', 'Vestido slip cream', ['vestidos'], ['largos', 'fiesta'], 'Seda', 'Crema', ['S', 'M', 'L'], 168000),
    p('vestido-slip-rosa', 'Vestido slip rosa', ['vestidos'], ['largos', 'fiesta'], 'Seda', 'Rosa', ['XS', 'S', 'M', 'L'], 210000, { precioOferta: 147000 }),
    p('mono-de-lino-salvia', 'Mono de lino salvia', ['vestidos'], ['monos', 'lino'], 'Lino', 'Salvia', ['S', 'M'], 198000, { sinStock: true }),
    p('vestido-camisero-rayado', 'Vestido camisero rayado', ['vestidos'], ['midi'], 'Algodón', 'Azul', ['S', 'M', 'L', 'XL'], 168000, { precioOferta: 134400 }),
    p('vestido-corto-de-lino', 'Vestido corto de lino', ['vestidos'], ['cortos', 'lino'], 'Lino', 'Arena', ['XS', 'S', 'M'], 156000, { ultimasUnidades: true }),
    p('vestido-largo-bordado', 'Vestido largo bordado', ['vestidos'], ['largos'], 'Algodón', 'Blanco', ['S', 'M', 'L'], 232000, { nuevo: true }),
    p('vestido-corto-velvet', 'Vestido corto velvet', ['vestidos'], ['cortos', 'fiesta'], 'Velvet', 'Negro', ['XS', 'S', 'M', 'L'], 178000),
    p('mono-sastrero-navy', 'Mono sastrero navy', ['vestidos'], ['monos'], 'Lana fría', 'Navy', ['S', 'M', 'L'], 219000),
    p('vestido-midi-plisado', 'Vestido midi plisado', ['vestidos'], ['midi'], 'Crepe', 'Verde', ['S', 'M', 'L'], 196000, { precioOferta: 156800 }),
    p('vestido-largo-de-lino', 'Vestido largo de lino', ['vestidos'], ['largos', 'lino'], 'Lino', 'Crudo', ['M', 'L', 'XL'], 224000),
    p('vestido-cruzado-crepe', 'Vestido cruzado crepe', ['vestidos'], ['midi', 'fiesta'], 'Crepe', 'Bordó', ['XS', 'S', 'M'], 199000, { nuevo: true }),
    p('vestido-corto-de-algodon', 'Vestido corto de algodón', ['vestidos'], ['cortos'], 'Algodón', 'Rosa', ['S', 'M', 'L', 'XL'], 129000),

    p('blazer-cruzado-marfil', 'Blazer cruzado marfil', ['sastreria'], ['blazers'], 'Lana fría', 'Marfil', ['S', 'M', 'L'], 264000, { nuevo: true }),
    p('blazer-navy', 'Blazer navy', ['sastreria'], ['blazers'], 'Lana fría', 'Navy', ['XS', 'S', 'M', 'L'], 264000, { colores: ['Navy', 'Negro'] }),
    p('pantalon-palazzo-navy', 'Pantalón palazzo navy', ['sastreria', 'pantalones'], ['pantalones'], 'Lana fría', 'Navy', ['S', 'M', 'L'], 172000, { precioOferta: 137600 }),
    p('pantalon-sastrero-arena', 'Pantalón sastrero arena', ['sastreria', 'pantalones'], ['pantalones'], 'Lana fría', 'Arena', ['XS', 'S', 'M', 'L', 'XL'], 158000),
    p('chaleco-sastrero-gris', 'Chaleco sastrero gris', ['sastreria'], ['chalecos'], 'Lana fría', 'Gris', ['S', 'M', 'L'], 118000),
    p('pantalon-de-lino-crudo', 'Pantalón de lino crudo', ['pantalones'], [], 'Lino', 'Crudo', ['S', 'M', 'L'], 139000, { nuevo: true }),

    p('sweater-trenzado', 'Sweater trenzado', ['tejidos'], ['sweaters'], 'Lana merino', 'Rosa', ['S', 'M', 'L'], 132000, { colores: ['Rosa', 'Crema'] }),
    p('sweater-cuello-alto-crema', 'Sweater cuello alto crema', ['tejidos'], ['sweaters'], 'Lana merino', 'Crema', ['S', 'M', 'L'], 149000, { nuevo: true }),
    p('cardigan-corto-bordo', 'Cardigan corto bordó', ['tejidos'], ['cardigans'], 'Lana merino', 'Bordó', ['S', 'M'], 152000, { sinStock: true }),

    p('camisa-de-seda-rosa', 'Camisa de seda rosa', ['camisas'], [], 'Seda', 'Rosa', ['S', 'M', 'L'], 148000, { ultimasUnidades: true }),
    p('camisa-de-algodon', 'Camisa de algodón', ['camisas'], [], 'Algodón', 'Blanco', ['XS', 'S', 'M', 'L', 'XL'], 120000, { precioOferta: 96000 }),
    p('camisa-de-lino-celeste', 'Camisa de lino celeste', ['camisas'], [], 'Lino', 'Azul', ['S', 'M', 'L'], 134000),

    p('sandalias-velvet', 'Sandalias velvet', ['accesorios'], ['calzado'], 'Velvet', 'Bordó', ['36', '37', '38', '39'], 142000),
    p('cartera-de-cuero-trenzado', 'Cartera de cuero trenzado', ['accesorios'], ['carteras'], 'Cuero', 'Suela', ['Único'], 156000),
    p('sombrero-de-paja', 'Sombrero de paja', ['accesorios'], ['sombreros'], 'Paja', 'Natural', ['Único'], 58000),
    p('aros-dorados', 'Aros dorados', ['accesorios'], ['bijou'], 'Bronce', 'Dorado', ['Único'], 34000, { nuevo: true }),
    p('bolso-de-lino', 'Bolso de lino', ['accesorios'], ['carteras'], 'Lino', 'Crudo', ['Único'], 98000, { precioOferta: 78400 }),
    p('sandalias-de-cuero', 'Sandalias de cuero', ['accesorios'], ['calzado'], 'Cuero', 'Suela', ['36', '37', '38', '39', '40'], 128000),
    p('pollera-midi-arena', 'Pollera midi arena', ['sale'], [], 'Lino', 'Arena', ['XS', 'S', 'M', 'L'], 140000, { precioOferta: 98000 }),
];

// Más vendidos (/mas-vendidos): lista de ejemplo, en orden
const masVendidos = [
    'sweater-trenzado', 'pollera-midi-arena', 'cartera-de-cuero-trenzado', 'sandalias-velvet',
    'vestido-midi-de-lino', 'pantalon-palazzo-navy', 'blazer-cruzado-marfil', 'vestido-midi-velvet',
];

// Productos de una categoría (Novedades y Sale se arman solas)
export function productosDeCategoria(clave) {
    if (clave === 'novedades') return productos.filter((pr) => pr.nuevo);
    if (clave === 'mas-vendidos') return masVendidos.map((slug) => productos.find((pr) => pr.slug === slug));
    if (clave === 'sale') return productos.filter((pr) => pr.precioOferta);
    return productos.filter((pr) => pr.categorias.includes(clave));
}

export const buscarPorSlug = (slug) => productos.find((pr) => pr.slug === slug);

// Unidades de un talle. Si el producto no trae "stock", se arma un número fijo
// a partir del nombre (siempre da lo mismo, así la tienda y el panel coinciden).
export function stockDeTalle(producto, talle) {
    if (producto.stock?.[talle] != null) return producto.stock[talle];
    if (producto.sinStock) return 0;
    if (producto.ultimasUnidades) return 2;
    const semilla = [...`${producto.slug}${talle}`].reduce((suma, letra) => suma + letra.charCodeAt(0), 0);
    return [0, 3, 5, 8, 12][semilla % 5];
}
