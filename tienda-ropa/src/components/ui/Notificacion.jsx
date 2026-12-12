import { Toast, ToastContainer } from 'react-bootstrap';
import Aviso from './Aviso';
import '../../styles/ui/avisos-y-badges.css';

// Toast flotante abajo a la derecha: "Agregaste Vestido midi de lino (S) a tu bolsa."
export default function Notificacion({ visible, onCerrar, tipo = 'exito', duracion = 4000, children }) {
    return (
        <ToastContainer position="bottom-end" containerPosition="fixed" className="notificaciones">
            <Toast show={visible} onClose={onCerrar} delay={duracion} autohide className="notificacion">
                <Aviso tipo={tipo} onCerrar={onCerrar}>{children}</Aviso>
            </Toast>
        </ToastContainer>
    );
}
