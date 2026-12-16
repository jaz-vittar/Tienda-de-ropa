-- Modelo de datos de la tienda. Correr con `npm run db:init` (borra y vuelve a crear todo).

DROP TABLE IF EXISTS pedido_historial, pedido_items, pedidos, favoritos, variantes, producto_colores,
    producto_imagenes, producto_categorias, productos, categorias, cupones, banners, usuarios CASCADE;

-- Los nombres de roles y estados son los del contrato (docs/contrato-api.md)
CREATE TABLE usuarios (
    id            SERIAL PRIMARY KEY,
    nombre        TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    telefono      TEXT,
    dni           TEXT CHECK (dni ~ '^[0-9]{7,8}$'),   -- se completa en Mis datos o al comprar
    foto          TEXT,   -- foto de perfil como data URL (imagen chica, la achica el front)
    rol           TEXT NOT NULL DEFAULT 'cliente' CHECK (rol IN ('cliente', 'vendedora', 'admin', 'duena')),
    creado_en     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE categorias (
    id       SERIAL PRIMARY KEY,
    slug     TEXT NOT NULL UNIQUE,
    nombre   TEXT NOT NULL,
    imagen   TEXT,
    padre_id INT REFERENCES categorias(id) ON DELETE SET NULL,
    activo   BOOLEAN NOT NULL DEFAULT true   -- false = no se muestra en el menú de la tienda
);

CREATE TABLE productos (
    id            SERIAL PRIMARY KEY,
    slug          TEXT NOT NULL UNIQUE,
    nombre        TEXT NOT NULL,
    descripcion   TEXT,
    categoria_id  INT REFERENCES categorias(id) ON DELETE SET NULL,
    precio        INT NOT NULL CHECK (precio > 0),
    precio_oferta INT CHECK (precio_oferta > 0),
    nuevo         BOOLEAN NOT NULL DEFAULT false,
    destacado     BOOLEAN NOT NULL DEFAULT false,
    activo        BOOLEAN NOT NULL DEFAULT true,
    detalles      JSONB NOT NULL DEFAULT '[]',   -- [{ titulo, texto }] para los acordeones
    creado_en     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Además de su categoría principal (productos.categoria_id), un producto puede estar en otras
-- y en subcategorías. Ej: Pantalón Corvus está en Sastrería, Sastrería > Pantalones y Pantalones.
CREATE TABLE producto_categorias (
    producto_id  INT NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
    categoria_id INT NOT NULL REFERENCES categorias(id) ON DELETE CASCADE,
    PRIMARY KEY (producto_id, categoria_id)
);

CREATE TABLE producto_imagenes (
    id          SERIAL PRIMARY KEY,
    producto_id INT NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
    color       TEXT,           -- de qué color es la foto (NULL = sirve para todos)
    url         TEXT NOT NULL,
    orden       INT NOT NULL DEFAULT 0
);

CREATE TABLE producto_colores (
    id          SERIAL PRIMARY KEY,
    producto_id INT NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
    nombre      TEXT NOT NULL,
    hex         TEXT NOT NULL,
    orden       INT NOT NULL DEFAULT 0,
    UNIQUE (producto_id, nombre)
);

-- Una fila por combinación color × talle, con su stock
CREATE TABLE variantes (
    id          SERIAL PRIMARY KEY,
    producto_id INT NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
    color       TEXT NOT NULL,
    talle       TEXT NOT NULL CHECK (talle IN ('XS', 'S', 'M', 'L', 'XL', 'Único')),
    stock       INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    UNIQUE (producto_id, color, talle)
);

CREATE TABLE cupones (
    id          SERIAL PRIMARY KEY,
    codigo      TEXT NOT NULL UNIQUE,
    tipo        TEXT NOT NULL CHECK (tipo IN ('porcentaje', 'monto')),
    valor       INT NOT NULL CHECK (valor > 0),
    descripcion TEXT,
    minimo      INT NOT NULL DEFAULT 0,   -- subtotal mínimo para usarlo
    limite      INT,            -- NULL = sin límite de usos
    usos        INT NOT NULL DEFAULT 0,
    vence       DATE,           -- NULL = no vence
    activo      BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE pedidos (
    id                SERIAL PRIMARY KEY,
    usuario_id        INT REFERENCES usuarios(id) ON DELETE SET NULL,   -- NULL = compra de invitado
    contacto_nombre   TEXT NOT NULL,
    contacto_email    TEXT NOT NULL,
    contacto_telefono TEXT,
    estado            TEXT NOT NULL DEFAULT 'pendiente_pago'
                      CHECK (estado IN ('pendiente_pago', 'pagado', 'en_preparacion', 'enviado', 'entregado', 'cancelado')),
    envio_tipo        TEXT NOT NULL CHECK (envio_tipo IN ('domicilio', 'sucursal', 'retiro')),
    envio_costo       INT NOT NULL DEFAULT 0,
    direccion         JSONB,   -- { calle, ciudad, provincia, cp } · en retiro: { local }
    pago_metodo       TEXT NOT NULL CHECK (pago_metodo IN ('tarjeta', 'billetera', 'transferencia')),
    pago_estado       TEXT NOT NULL DEFAULT 'pendiente' CHECK (pago_estado IN ('pendiente', 'aprobado', 'rechazado')),
    cupon_codigo      TEXT,
    subtotal          INT NOT NULL,
    descuento         INT NOT NULL DEFAULT 0,
    total             INT NOT NULL,
    creado_en         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Se guarda una copia del nombre y precio: si después cambia el producto, el pedido no cambia
CREATE TABLE pedido_items (
    id              SERIAL PRIMARY KEY,
    pedido_id       INT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id     INT REFERENCES productos(id) ON DELETE SET NULL,
    nombre          TEXT NOT NULL,
    color           TEXT NOT NULL,
    talle           TEXT NOT NULL,
    precio_unitario INT NOT NULL,
    cantidad        INT NOT NULL CHECK (cantidad > 0),
    imagen          TEXT
);

CREATE TABLE pedido_historial (
    id        SERIAL PRIMARY KEY,
    pedido_id INT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    estado    TEXT NOT NULL,
    nota      TEXT,
    fecha     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE favoritos (
    usuario_id  INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    producto_id INT NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
    PRIMARY KEY (usuario_id, producto_id)
);

CREATE TABLE banners (
    id     SERIAL PRIMARY KEY,
    imagen TEXT NOT NULL,
    titulo TEXT,
    texto  TEXT,
    link   TEXT,
    orden  INT NOT NULL DEFAULT 0,
    activo BOOLEAN NOT NULL DEFAULT true
);

CREATE INDEX ON productos (categoria_id);
CREATE INDEX ON variantes (producto_id);
CREATE INDEX ON pedidos (usuario_id);
CREATE INDEX ON pedidos (estado);
