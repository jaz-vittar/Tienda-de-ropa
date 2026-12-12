-- Datos de prueba. Se corre después de schema.sql con `npm run db:init`.
-- Usuarios: admin@tienda.com / admin123 (duena)  ·  cliente@tienda.com / cliente123 (cliente)

INSERT INTO usuarios (id, nombre, email, password_hash, telefono, rol) VALUES
  (1, 'Dueña Tienda',  'admin@tienda.com',   '$2b$10$jTgJbsaXe53rGI679bUoy.J8kB7E/rrXhOUhLTN7mdAKIQrX3EWKm', '3815550001', 'duena'),
  (2, 'Camila Méndez', 'cliente@tienda.com', '$2b$10$fQ5x5bV7.hCwdMMu4nauE.WFI2bfH4upqvg2PdPldVU2AWc1e.1zy', '3815550002', 'cliente');

INSERT INTO categorias (id, slug, nombre, imagen) VALUES
  (1, 'vestidos',   'Vestidos',   'https://picsum.photos/seed/cat-vestidos/800/1000'),
  (2, 'sastreria',  'Sastrería',  'https://picsum.photos/seed/cat-sastreria/800/1000'),
  (3, 'tejidos',    'Tejidos',    'https://picsum.photos/seed/cat-tejidos/800/1000'),
  (4, 'accesorios', 'Accesorios', 'https://picsum.photos/seed/cat-accesorios/800/1000');

INSERT INTO productos (id, slug, nombre, descripcion, categoria_id, precio, precio_oferta, nuevo, destacado) VALUES
  (1,  'vestido-midi-de-lino',      'Vestido midi de lino',      'Vestido midi de lino con lazo en la cintura.',        1, 189000, 151200, true,  true),
  (2,  'vestido-camisero-rayado',   'Vestido camisero rayado',   'Camisero de algodón con rayas finas y botones.',      1, 142000, NULL,   true,  false),
  (3,  'vestido-largo-satinado',    'Vestido largo satinado',    'Vestido largo de satén con espalda descubierta.',     1, 215000, NULL,   false, true),
  (4,  'vestido-corto-de-gasa',     'Vestido corto de gasa',     'Vestido corto con volados y forro interior.',         1, 118000, 94400,  false, false),
  (5,  'vestido-tejido-acanalado',  'Vestido tejido acanalado',  'Vestido al cuerpo de punto acanalado.',               1, 132000, NULL,   true,  false),
  (6,  'vestido-envolvente-floral', 'Vestido envolvente floral', 'Vestido cruzado con estampa floral.',                 1, 156000, NULL,   false, false),
  (7,  'blazer-oversize',           'Blazer oversize',           'Blazer de sarga con hombreras suaves.',               2, 238000, NULL,   true,  true),
  (8,  'pantalon-sastrero-recto',   'Pantalón sastrero recto',   'Pantalón de tiro alto con pinzas.',                   2, 129000, NULL,   false, true),
  (9,  'chaleco-sastrero',          'Chaleco sastrero',          'Chaleco entallado con botones forrados.',             2, 98000,  78400,  false, false),
  (10, 'pantalon-palazzo',          'Pantalón palazzo',          'Palazzo fluido de crepe con cintura elástica.',       2, 121000, NULL,   true,  false),
  (11, 'falda-midi-plisada',        'Falda midi plisada',        'Falda plisada con cierre invisible.',                 2, 104000, NULL,   false, false),
  (12, 'traje-de-lino',             'Traje de lino',             'Conjunto de saco y pantalón de lino.',                2, 312000, 249600, false, false),
  (13, 'sweater-de-cachemira',      'Sweater de cachemira',      'Sweater de cuello redondo, mezcla de cachemira.',     3, 176000, NULL,   true,  true),
  (14, 'cardigan-largo',            'Cárdigan largo',            'Cárdigan largo con bolsillos.',                       3, 148000, NULL,   false, false),
  (15, 'polera-de-punto-fino',      'Polera de punto fino',      'Polera de hilado fino, ideal para abajo del blazer.', 3, 86000,  NULL,   false, true),
  (16, 'chaleco-tejido-trenzado',   'Chaleco tejido trenzado',   'Chaleco de trenzas tejido a mano.',                   3, 92000,  73600,  false, false),
  (17, 'sweater-cropped',           'Sweater cropped',           'Sweater corto con mangas globo.',                     3, 112000, NULL,   true,  false),
  (18, 'conjunto-tejido',           'Conjunto tejido',           'Top y pantalón de punto.',                            3, 198000, NULL,   false, false),
  (19, 'cartera-de-cuero',          'Cartera de cuero',          'Cartera de cuero vacuno con correa regulable.',       4, 165000, NULL,   false, true),
  (20, 'cinturon-de-cuero',         'Cinturón de cuero',         'Cinturón con hebilla dorada.',                        4, 48000,  NULL,   true,  false),
  (21, 'panuelo-de-seda',           'Pañuelo de seda',           'Pañuelo cuadrado de seda estampada.',                 4, 39000,  31200,  false, false),
  (22, 'sombrero-de-paja',          'Sombrero de paja',          'Sombrero de ala ancha.',                              4, 56000,  NULL,   true,  false),
  (23, 'aros-dorados',              'Aros dorados',              'Aros argolla bañados en oro.',                        4, 28000,  NULL,   false, false),
  (24, 'bufanda-tejida',            'Bufanda tejida',            'Bufanda larga de lana merino.',                       4, 44000,  NULL,   false, false);

UPDATE productos SET detalles = '[
  {"titulo": "Composición", "texto": "Ver etiqueta interna."},
  {"titulo": "Cuidados", "texto": "Lavar a mano con agua fría. No usar secarropas."},
  {"titulo": "Envíos y cambios", "texto": "Envío gratis desde $150.000. Cambios dentro de los 30 días."}
]';

-- 3 fotos por producto (imágenes de relleno: reemplazar por fotos reales)
INSERT INTO producto_imagenes (producto_id, url, orden)
SELECT p.id, 'https://picsum.photos/seed/' || p.slug || '-' || n || '/800/1200', n
FROM productos p, generate_series(1, 3) AS n;

INSERT INTO producto_colores (producto_id, nombre, hex, orden) VALUES
  (1, 'Arena', '#D8C8B0', 1), (1, 'Negro', '#1A1A1A', 2), (1, 'Oliva', '#6B6B3A', 3),
  (2, 'Azul', '#2F4A7A', 1), (2, 'Blanco', '#F4F1EA', 2),
  (3, 'Bordó', '#5E1A2B', 1), (3, 'Negro', '#1A1A1A', 2),
  (4, 'Rosa', '#E8B4B8', 1), (4, 'Crema', '#EFE6D2', 2),
  (5, 'Camel', '#B08355', 1), (5, 'Negro', '#1A1A1A', 2),
  (6, 'Verde', '#4F6B4A', 1),
  (7, 'Negro', '#1A1A1A', 1), (7, 'Arena', '#D8C8B0', 2), (7, 'Gris', '#8A8A8A', 3),
  (8, 'Negro', '#1A1A1A', 1), (8, 'Crudo', '#E9E1CF', 2),
  (9, 'Gris', '#8A8A8A', 1),
  (10, 'Chocolate', '#4B3223', 1), (10, 'Negro', '#1A1A1A', 2),
  (11, 'Arena', '#D8C8B0', 1),
  (12, 'Crudo', '#E9E1CF', 1), (12, 'Oliva', '#6B6B3A', 2),
  (13, 'Camel', '#B08355', 1), (13, 'Gris', '#8A8A8A', 2), (13, 'Crema', '#EFE6D2', 3),
  (14, 'Gris', '#8A8A8A', 1),
  (15, 'Negro', '#1A1A1A', 1), (15, 'Blanco', '#F4F1EA', 2), (15, 'Bordó', '#5E1A2B', 3),
  (16, 'Crudo', '#E9E1CF', 1),
  (17, 'Lavanda', '#B9A8D0', 1), (17, 'Crema', '#EFE6D2', 2),
  (18, 'Camel', '#B08355', 1),
  (19, 'Negro', '#1A1A1A', 1), (19, 'Suela', '#8B5A2B', 2),
  (20, 'Negro', '#1A1A1A', 1), (20, 'Suela', '#8B5A2B', 2),
  (21, 'Estampado', '#C9A66B', 1),
  (22, 'Natural', '#D9C08C', 1),
  (23, 'Dorado', '#C9A227', 1),
  (24, 'Gris', '#8A8A8A', 1), (24, 'Camel', '#B08355', 2);

-- Ropa: talles XS a XL con stock "variado". Accesorios (categoría 4): talle único 'U'.
INSERT INTO variantes (producto_id, color, talle, stock)
SELECT c.producto_id, c.nombre, t.talle, (c.producto_id * 7 + c.orden * 3 + t.ord * 5) % 9
FROM producto_colores c
JOIN productos p ON p.id = c.producto_id AND p.categoria_id <> 4
CROSS JOIN (VALUES ('XS', 1), ('S', 2), ('M', 3), ('L', 4), ('XL', 5)) AS t(talle, ord);

INSERT INTO variantes (producto_id, color, talle, stock)
SELECT c.producto_id, c.nombre, 'U', 4 + (c.producto_id + c.orden) % 8
FROM producto_colores c
JOIN productos p ON p.id = c.producto_id AND p.categoria_id = 4;

-- Casos especiales para probar el front
UPDATE variantes SET stock = 0 WHERE producto_id = 6;                       -- sin stock
UPDATE variantes SET stock = 0 WHERE producto_id = 9;                       -- últimas unidades:
UPDATE variantes SET stock = 2 WHERE producto_id = 9 AND talle = 'M';       --   solo quedan 2

INSERT INTO cupones (codigo, tipo, valor, descripcion, limite, usos, vence, activo) VALUES
  ('BIENVENIDA15', 'porcentaje', 15,    '15% en tu primera compra', 500,  37, NULL,                       true),
  ('VERANO10000',  'monto',      10000, '$10.000 de descuento',     100,  12, CURRENT_DATE + 30,          true),
  ('INVIERNO20',   'porcentaje', 20,    'Liquidación de invierno',  NULL, 80, CURRENT_DATE - 10,          true);

INSERT INTO banners (imagen, titulo, texto, link, orden) VALUES
  ('https://picsum.photos/seed/banner-1/1600/900', 'Nueva colección', 'Lino y algodón para el verano', '/novedades', 1),
  ('https://picsum.photos/seed/banner-2/1600/900', 'Sastrería',       'Blazers y pantalones',          '/sastreria', 2),
  ('https://picsum.photos/seed/banner-3/1600/900', 'Sale',            'Hasta 20% off',                 '/sale',      3);

-- 5 pedidos en distintos estados (para el panel admin)
INSERT INTO pedidos (id, usuario_id, contacto_nombre, contacto_email, contacto_telefono, estado, envio_tipo, envio_costo,
                     direccion, pago_metodo, pago_estado, cupon_codigo, subtotal, descuento, total, creado_en) VALUES
  (1001, 2,    'Camila Méndez', 'cliente@tienda.com', '3815550002', 'entregado',      'domicilio', 0,
   '{"calle": "Av. Mate de Luna 1200", "ciudad": "San Miguel de Tucumán", "provincia": "Tucumán", "cp": "4000"}',
   'tarjeta', 'aprobado', NULL, 238000, 0, 238000, now() - interval '12 days'),
  (1002, 2,    'Camila Méndez', 'cliente@tienda.com', '3815550002', 'enviado',        'domicilio', 6500,
   '{"calle": "Av. Mate de Luna 1200", "ciudad": "San Miguel de Tucumán", "provincia": "Tucumán", "cp": "4000"}',
   'tarjeta', 'aprobado', 'BIENVENIDA15', 86000, 12900, 79600, now() - interval '4 days'),
  (1003, NULL, 'Lucía Torres',  'lucia@ejemplo.com',  '3815550003', 'en_preparacion', 'retiro',    0, NULL,
   'tarjeta', 'aprobado', NULL, 151200, 0, 151200, now() - interval '1 day'),
  (1004, NULL, 'Sofía Paz',     'sofia@ejemplo.com',  '3815550004', 'pagado',         'domicilio', 0,
   '{"calle": "San Martín 450", "ciudad": "Yerba Buena", "provincia": "Tucumán", "cp": "4107"}',
   'tarjeta', 'aprobado', NULL, 341000, 0, 341000, now() - interval '3 hours'),
  (1005, NULL, 'Martina Ruiz',  'martina@ejemplo.com', NULL,        'pendiente_pago', 'domicilio', 6500,
   '{"calle": "Laprida 80", "ciudad": "San Miguel de Tucumán", "provincia": "Tucumán", "cp": "4000"}',
   'transferencia', 'pendiente', NULL, 48000, 0, 54500, now() - interval '1 hour');

INSERT INTO pedido_items (pedido_id, producto_id, nombre, color, talle, precio_unitario, cantidad, imagen) VALUES
  (1001, 7,  'Blazer oversize',         'Negro', 'M', 238000, 1, 'https://picsum.photos/seed/blazer-oversize-1/800/1200'),
  (1002, 15, 'Polera de punto fino',    'Negro', 'S', 86000,  1, 'https://picsum.photos/seed/polera-de-punto-fino-1/800/1200'),
  (1003, 1,  'Vestido midi de lino',    'Arena', 'M', 151200, 1, 'https://picsum.photos/seed/vestido-midi-de-lino-1/800/1200'),
  (1004, 8,  'Pantalón sastrero recto', 'Negro', 'L', 129000, 1, 'https://picsum.photos/seed/pantalon-sastrero-recto-1/800/1200'),
  (1004, 3,  'Vestido largo satinado',  'Bordó', 'S', 212000, 1, 'https://picsum.photos/seed/vestido-largo-satinado-1/800/1200'),
  (1005, 20, 'Cinturón de cuero',       'Suela', 'U', 48000,  1, 'https://picsum.photos/seed/cinturon-de-cuero-1/800/1200');

INSERT INTO pedido_historial (pedido_id, estado, fecha)
SELECT p.id, e.estado, p.creado_en + (e.ord - 1) * interval '2 hours'
FROM pedidos p
CROSS JOIN (VALUES ('pendiente_pago', 1), ('pagado', 2), ('en_preparacion', 3), ('enviado', 4), ('entregado', 5)) AS e(estado, ord)
WHERE e.ord <= CASE p.estado WHEN 'pendiente_pago' THEN 1 WHEN 'pagado' THEN 2 WHEN 'en_preparacion' THEN 3
                             WHEN 'enviado' THEN 4 ELSE 5 END;

INSERT INTO favoritos (usuario_id, producto_id) VALUES (2, 1), (2, 13);

-- Como cargamos ids a mano, avanzamos los contadores para que los próximos no choquen
SELECT setval('usuarios_id_seq',   (SELECT MAX(id) FROM usuarios));
SELECT setval('categorias_id_seq', (SELECT MAX(id) FROM categorias));
SELECT setval('productos_id_seq',  (SELECT MAX(id) FROM productos));
SELECT setval('pedidos_id_seq',    (SELECT MAX(id) FROM pedidos));
