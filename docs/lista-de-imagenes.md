# Imágenes de la tienda

## Dónde están

Las fotos de producto están en **`tienda-ropa/public/img/productos/`**, con una carpeta por categoría (vestidos, sastreria, pantalones, tejidos, camisas, polleras, accesorios), adentro una por producto, y un archivo por foto, nombrado con el color y un número:

```
public/img/productos/sastreria/blazer-corvus/ladrillo-1.jpg
public/img/productos/sastreria/blazer-corvus/ladrillo-2.webp
public/img/productos/sastreria/blazer-corvus/esmeralda-1.jpg
```

- La **1** de cada color es la que sale en las tarjetas, la bolsa y los pedidos.
- El **primer color** de cada producto es el principal. Al elegir otro color en la ficha, la galería muestra las fotos de ese color.
- La lista de fotos de cada producto está en `src/datos/fotos.js`. Los productos (nombre, precio, talles, categoría) están en `src/datos/catalogo.js`.

## Para agregar un producto nuevo

1. Creá la carpeta `public/img/productos/<categoría>/<nombre-del-producto>/`, en minúscula, sin espacios, tildes ni ñ.
2. Guardá las fotos como `<color>-1.jpg`, `<color>-2.jpg`, etc., en el orden en que querés que se vean.
3. Agregalo en `src/datos/fotos.js` y en `src/datos/catalogo.js`, igual que los demás.
4. Si el color es nuevo, agregá su muestra en `coloresHex` (en `catalogo.js`).

Las fotos van verticales, en proporción 2:3 (por ejemplo 1200 × 1800 px), y conviene que pesen menos de 500 KB.

## Fotos de producto que se usan en otras partes

| Lugar | Foto |
|---|---|
| Inicio, slide "Días de sol" | vestido-halter, blanco 1, 3 y 2 |
| Inicio, slide "Noches de satén" | mono-largo-fajin, bordó 1, 2 y 4 |
| Inicio, slide "Sastrería" | blazer-corvus, ladrillo 2 y esmeralda 1 y 3 |
| Inicio, banners | vestido-asimetrico-satinado rojo 2 · blazer-lagos negro 2 |
| Menú del celular (Sastrería) | blazer-corvus esmeralda 4 |
| Login | vestido-kolding crudo 2 |
| Nuestra historia (vestido) | vestido-lucca arena 2 |

Las fotos del taller de "Nuestra historia" están en `public/img/historia/`: `taller-portada.jpg` (arriba) y `taller.jpg` (al lado del vestido).

## Lo que falta

| Foto | Dónde va | Forma |
|---|---|---|
| `favicon.svg` o `favicon.png` | Ícono de la pestaña del navegador (va en `public/`) | cuadrado |

Los locales ya muestran un mapa de Google, así que no hace falta una imagen del mapa.

Usá fotos propias o de bancos gratuitos (Unsplash, Pexels). Si la tienda se publica, no uses fotos de otras marcas.
