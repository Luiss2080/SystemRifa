import { House, Ticket } from 'lucide-react';
import { PaginaError } from '../components/paginas/PaginaError.jsx';

export function NotFoundPage() {
  return (
    <PaginaError
      codigo="404"
      titulo="Este número no salió"
      texto="La página que buscas no existe o cambió de lugar. Vuelve al inicio o elige una rifa abierta."
      acciones={[
        { texto: 'Volver al inicio', to: '/', icon: House },
        { texto: 'Ver las rifas', to: '/explorar', icon: Ticket },
      ]}
    />
  );
}
