// Foto de perfil. La API todavía no guarda fotos de usuario: se guarda en este navegador,
// una por cuenta, achicada a un cuadrado de 160 px (pesa pocos KB).
import { useSyncExternalStore } from 'react';

const clave = (usuario) => `hibia-foto-${usuario.id}`;
const EVENTO = 'hibia-foto';
const LADO = 160;

const suscribir = (aviso) => {
    window.addEventListener(EVENTO, aviso);
    window.addEventListener('storage', aviso); // cambios hechos en otra pestaña
    return () => {
        window.removeEventListener(EVENTO, aviso);
        window.removeEventListener('storage', aviso);
    };
};

// La foto (data URL) de la cuenta, o null. Se actualiza sola cuando se cambia.
export function useFotoPerfil(usuario) {
    return useSyncExternalStore(suscribir, () => (usuario?.id ? localStorage.getItem(clave(usuario)) : null));
}

// Recorta la imagen al centro (cuadrada), la achica y la guarda. Devuelve una promesa.
export function guardarFotoPerfil(usuario, archivo) {
    return new Promise((resolver, rechazar) => {
        if (!archivo?.type.startsWith('image/')) {
            rechazar(new Error('Elegí una imagen (JPG, PNG o WEBP).'));
            return;
        }
        const url = URL.createObjectURL(archivo);
        const imagen = new Image();
        imagen.onload = () => {
            const lado = Math.min(imagen.width, imagen.height);
            const lienzo = document.createElement('canvas');
            lienzo.width = LADO;
            lienzo.height = LADO;
            lienzo.getContext('2d').drawImage(imagen, (imagen.width - lado) / 2, (imagen.height - lado) / 2, lado, lado, 0, 0, LADO, LADO);
            URL.revokeObjectURL(url);
            try {
                localStorage.setItem(clave(usuario), lienzo.toDataURL('image/jpeg', 0.85));
                window.dispatchEvent(new Event(EVENTO));
                resolver();
            } catch {
                rechazar(new Error('No se pudo guardar la foto. Probá con otra.'));
            }
        };
        imagen.onerror = () => {
            URL.revokeObjectURL(url);
            rechazar(new Error('No se pudo abrir la imagen. Probá con otra.'));
        };
        imagen.src = url;
    });
}

export function borrarFotoPerfil(usuario) {
    localStorage.removeItem(clave(usuario));
    window.dispatchEvent(new Event(EVENTO));
}
