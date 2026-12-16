// Foto de perfil: se guarda en la base (PUT y DELETE /cuenta/foto) y viene en usuario.foto,
// así aparece desde cualquier compu. Antes de subirla se recorta cuadrada y se achica a 160 px.
import { cuenta } from '../api';
import { useSesion } from '../hooks/useSesion';

const LADO = 160;

// Las fotos que antes se guardaban en el navegador ya no se usan: se borran
try {
    Object.keys(localStorage).filter((k) => k.startsWith('hibia-foto-')).forEach((k) => localStorage.removeItem(k));
} catch {
    // sin localStorage (modo privado estricto): no hay nada que borrar
}

// Recorta la imagen al centro (cuadrada) y la achica. → promesa con el data URL (JPG, pocos KB)
function achicarFoto(archivo) {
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
            resolver(lienzo.toDataURL('image/jpeg', 0.85));
        };
        imagen.onerror = () => {
            URL.revokeObjectURL(url);
            rechazar(new Error('No se pudo abrir la imagen. Probá con otra.'));
        };
        imagen.src = url;
    });
}

// { foto, guardar(archivo), borrar() }: guardar y borrar devuelven promesas y actualizan la sesión
export function useFotoPerfil() {
    const { usuario, actualizarUsuario } = useSesion();

    const guardar = async (archivo) => {
        const { usuario: guardado } = await cuenta.guardarFoto(await achicarFoto(archivo));
        actualizarUsuario({ foto: guardado.foto });
    };
    const borrar = async () => {
        await cuenta.borrarFoto();
        actualizarUsuario({ foto: null });
    };

    return { foto: usuario?.foto ?? null, guardar, borrar };
}
