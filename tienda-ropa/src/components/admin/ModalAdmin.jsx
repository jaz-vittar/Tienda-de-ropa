import { Modal } from 'react-bootstrap';
import Icono from '../ui/Icono';
import '../../styles/admin/layout-admin.css';

// Ventana del panel: confirmar una baja, invitar un usuario, editar un cupón...
// acciones: botones del pie.  onEnviar: si se pasa, el contenido es un formulario (Enter = guardar)
export default function ModalAdmin({ abierto, onCerrar, titulo, children, acciones, onEnviar, ancho = 'md' }) {
    const cuerpo = (
        <>
            <div className="modal-admin__cuerpo">{children}</div>
            {acciones && <div className="modal-admin__acciones">{acciones}</div>}
        </>
    );

    return (
        <Modal show={abierto} onHide={onCerrar} centered size={ancho === 'lg' ? 'lg' : undefined} className="modal-admin" aria-labelledby="titulo-modal-admin">
            <div className="modal-admin__cabecera">
                <h2 id="titulo-modal-admin" className="modal-admin__titulo">{titulo}</h2>
                <button type="button" className="icono" onClick={onCerrar} aria-label="Cerrar">
                    <Icono nombre="cerrar" tamanio={20} />
                </button>
            </div>
            {onEnviar
                ? <form noValidate onSubmit={(e) => { e.preventDefault(); onEnviar(); }}>{cuerpo}</form>
                : cuerpo}
        </Modal>
    );
}
