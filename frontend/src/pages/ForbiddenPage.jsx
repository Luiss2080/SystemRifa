import { LayoutDashboard, MessageCircle } from 'lucide-react';
import { PaginaError } from '../components/paginas/PaginaError.jsx';

export function ForbiddenPage() {
  return (
    <PaginaError
      codigo="403"
      titulo="Esta puerta tiene llave"
      texto="Tu cuenta no tiene permiso para abrir este módulo. Si crees que es un error, escríbenos."
      acciones={[
        { texto: 'Ir a mi panel', to: '/panel', icon: LayoutDashboard },
        { texto: 'Pedir ayuda', to: '/contacto', icon: MessageCircle },
      ]}
    />
  );
}
