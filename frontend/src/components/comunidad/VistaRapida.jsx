import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Clock, Dices, Eye, HeartHandshake, Ticket, Trophy } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { formatearBs, tiempoRestante } from '../../utils/format.js';
import { preseleccionar } from '../rifas/useSeleccion.js';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { BotonFavorita } from './BotonFavorita.jsx';
import { TableroMini } from './TableroMini.jsx';

/** Resumen de una rifa sin salir de la página: premios, precio, tablero y accesos. */
export function VistaRapida({ rifa, abierta, onClose }) {
  const navigate = useNavigate();
  const cliente = useQueryClient();
  const { rifaId, nombre, descripcion, causa, premios = [], precioTicket, fechaFin } = rifa;

  function probarSuerte() {
    const tickets = cliente.getQueryData(['rifa-tickets', String(rifaId)])?.items ?? [];
    const libres = tickets.filter(({ estado }) => estado === 'DISPONIBLE');
    if (libres.length > 0) {
      preseleccionar(rifaId, [libres[Math.floor(Math.random() * libres.length)].numeroTicket]);
    }
    navigate(`/rifas/${rifaId}`);
  }

  const datos = [
    [Ticket, 'Cada número', formatearBs(precioTicket)],
    [Clock, abierta ? 'Cierra en' : 'Venta', tiempoRestante(fechaFin)],
    [Trophy, 'Premios', premios.length],
  ];

  return (
    <Modal
      open
      onClose={onClose}
      icon={Eye}
      badge="Vista rápida"
      title={nombre}
      description={causa && `Apoya a ${causa.nombre}`}
      footer={
        <>
          {causa && (
            <Button variant="secondary" size="sm" to={`/causas/${causa.causaId}`}>
              <HeartHandshake /> Ver la causa
            </Button>
          )}
          {abierta && (
            <Button variant="amber" size="sm" onClick={probarSuerte}>
              <Dices /> Un número al azar
            </Button>
          )}
          <Button size="sm" to={`/rifas/${rifaId}`}>
            {abierta ? 'Elegir números' : 'Ver la rifa'} <ArrowRight />
          </Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <p className="flex-1 text-sm text-pretty text-tinta/75">
              {descripcion || 'Elige tus números y ayuda a esta causa.'}
            </p>
            <BotonFavorita rifa={rifa} />
          </div>
          <dl className="escalonado grid grid-cols-3 gap-2">
            {datos.map(([Icono, texto, valor], i) => (
              <div
                key={texto}
                className={`rounded-2xl bg-(--acento) p-2.5 text-center text-(--sobre-acento) ${['acento-verde', 'acento-ambar', 'acento-petroleo'][i]}`}
              >
                <Icono className="mx-auto size-4" aria-hidden="true" />
                <dt className="mt-1 text-[11px] font-semibold">{texto}</dt>
                <dd className="font-titulo text-sm font-extrabold">{valor}</dd>
              </div>
            ))}
          </dl>
          <ul className="escalonado space-y-2">
            {premios.map((premio) => {
              const Dibujo = dibujoPremio(premio.nombre);
              return (
                <li
                  key={premio.premioId}
                  className="flex items-center gap-3 rounded-2xl border border-tinta/10 p-2.5"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ambar text-tinta">
                    <Dibujo className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-extrabold">{premio.nombre}</span>
                  <span className="text-xs font-bold whitespace-nowrap text-tinta/70">
                    {formatearBs(premio.valor)}
                  </span>
                </li>
              );
            })}
            {premios.length === 0 && (
              <li className="text-sm text-tinta/70">Los premios se confirmarán pronto.</li>
            )}
          </ul>
        </div>
        <div>
          <h4 className="mb-2 text-sm font-extrabold">Así va el tablero</h4>
          <TableroMini rifaId={rifaId} />
        </div>
      </div>
    </Modal>
  );
}
