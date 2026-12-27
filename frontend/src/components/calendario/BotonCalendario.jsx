import { CalendarPlus } from 'lucide-react';
import { descargarIcs, eventoCierre } from '../../utils/calendario.js';
import { Button } from '../ui/Button.jsx';
import { useToast } from '../ui/Toast.jsx';

/** Descarga el cierre de una o varias rifas para el calendario del teléfono o la computadora. */
export function BotonCalendario({ rifas, children = 'Agendar', ...props }) {
  const toast = useToast();
  function agendar() {
    const nombre = rifas.length === 1 ? `rifa-${rifas[0].rifaId}` : 'calendario-de-rifas';
    descargarIcs(rifas.map(eventoCierre), nombre);
    toast.success('Archivo listo', 'Ábrelo para guardar la fecha en tu calendario.');
  }
  return (
    <Button onClick={agendar} {...props}>
      <CalendarPlus /> {children}
    </Button>
  );
}
