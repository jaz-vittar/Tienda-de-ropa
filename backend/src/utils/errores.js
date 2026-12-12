// Error con código HTTP y código para el front.
// Uso: throw new ApiError(409, 'STOCK_INSUFICIENTE', 'Queda 1 unidad...')
export class ApiError extends Error {
    constructor(status, error, mensaje, campos) {
        super(mensaje);
        this.status = status;
        this.error = error;
        this.campos = campos;
    }
}

export const noEncontrado = (que = 'El recurso') => new ApiError(404, 'NO_ENCONTRADO', `${que} no existe`);

// Para validar que un id que viene en la URL sea un número
export function idValido(valor) {
    const id = Number(valor);
    if (!Number.isInteger(id) || id <= 0) throw noEncontrado();
    return id;
}
