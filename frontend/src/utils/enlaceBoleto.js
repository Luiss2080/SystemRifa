/** Dirección pública que muestra el estado de un boleto. Es la que lleva el código QR. */
export const enlaceBoleto = (rifaId, numero) =>
  `${window.location.origin}/verificar?rifa=${rifaId}&numero=${numero}`;
