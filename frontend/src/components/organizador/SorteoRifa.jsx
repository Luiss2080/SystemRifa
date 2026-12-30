import { useState } from 'react';
import { CalendarClock, Check, CircleSlash, Clock, Trophy } from 'lucide-react';
import { tiempoRestante } from '../../utils/format.js';
import { PanelCard } from '../panel/PanelKit.jsx';
import { Button } from '../ui/Button.jsx';
import { ExtenderRifa, FinalizarRifa } from './CerrarRifa.jsx';
import { pasoCierre } from './claves.js';

/** Requisitos del sorteo y acciones de cierre de una rifa abierta. */
export function SorteoRifa({ rifa, puede, onSortear }) {
  const [ventana, setVentana] = useState('');
  const { conteos, premios = [] } = rifa;
  const cerrada = pasoCierre(rifa);
  const conPremios = premios.length > 0;
  const conVentas = conteos.VENDIDO > 0;
  const conFecha = cerrada || (conteos.DISPONIBLE === 0 && conteos.RESERVADO === 0);
  const listo = conPremios && conVentas && (conFecha || puede.adelantar);
  const cerrar = () => setVentana('');

  const requisitos = [
    [conPremios, 'Tiene premios cargados', 'Carga al menos un premio'],
    [conVentas, 'Hay números pagados', 'Falta vender al menos un número'],
    [
      conFecha,
      cerrada ? 'Llegó la fecha de cierre' : 'Se vendieron todos los números',
      `Tiempo para el cierre: ${tiempoRestante(rifa.fechaFin)}`,
    ],
  ];

  return (
    <PanelCard
      icon={Trophy}
      title="Sorteo y cierre"
      subtitle="Un número al azar por premio, solo entre los pagados"
      accent="verde"
    >
      <ul className="escalonado flex-1 space-y-2">
        {requisitos.map(([ok, cumplido, falta]) => (
          <li
            key={cumplido}
            className={`flex items-center gap-3 rounded-2xl p-3 text-sm font-bold ${ok ? 'bg-verde/15' : 'bg-ambar/15'}`}
          >
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-full text-tinta ${ok ? 'bg-verde' : 'bg-ambar'}`}
            >
              {ok ? <Check className="size-4" strokeWidth={3} /> : <Clock className="size-4" />}
            </span>
            {ok ? cumplido : falta}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        {puede.sortear && (
          <Button onClick={onSortear} disabled={!listo} className="grow">
            <Trophy />
            {conFecha || !puede.adelantar ? 'Realizar el sorteo' : 'Adelantar el sorteo'}
          </Button>
        )}
        {puede.administrar && (
          <Button variant="secondary" onClick={() => setVentana('extender')} className="grow">
            <CalendarClock /> Extender cierre
          </Button>
        )}
        {puede.administrar && !conVentas && (
          <Button variant="secondary" onClick={() => setVentana('finalizar')} className="grow">
            <CircleSlash /> Cerrar sin sorteo
          </Button>
        )}
      </div>
      {ventana === 'extender' && <ExtenderRifa rifa={rifa} onClose={cerrar} />}
      {ventana === 'finalizar' && <FinalizarRifa rifa={rifa} onClose={cerrar} />}
    </PanelCard>
  );
}
