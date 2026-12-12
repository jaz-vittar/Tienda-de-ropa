// "$ 189.000"
export const formatoPrecio = (valor) => `$ ${Math.round(Number(valor)).toLocaleString('es-AR')}`;

// "Camila Méndez" -> "CM"
export const iniciales = (nombre = '') =>
    nombre.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

// "Vestido midi de lino" -> "vestido-midi-de-lino"
export const aSlug = (texto = '') =>
    texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// 3 -> "03"
export const dosDigitos = (n) => String(n).padStart(2, '0');

// "Arena", "XS" -> "Arena|XS" (clave del stock por variante)
export const claveVariante = (color, talle) => `${color}|${talle}`;

// "Sastrería" -> "sastreria" (para buscar sin importar tildes ni mayúsculas)
export const normalizar = (texto = '') => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
