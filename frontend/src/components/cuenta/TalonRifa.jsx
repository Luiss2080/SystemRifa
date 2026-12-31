import { CalendarClock, CreditCard, Eye, HandCoins, TicketCheck, Trophy, Undo2 } from 'lucide-react';
import { formatearBs, multiplicarMontoBs, tiempoRestante } from '../../utils/format.js';
import { TiempoReserva } from '../rifas/CuentaRegresiva.jsx';
import { Button } from '../ui/Button.jsx';
import { SITUACIONES } from './situaciones.js';

/** Números de una rifa que están en la misma situación, en forma de talón. */
export function TalonRifa({ grupo, onPagar, onLiberar, onBoleto }) {
  const { rifa, numeros, situacion, reservadoHasta } = grupo;
  const { texto, acento, icono: Icono } = SITUACIONES[situacion];
  const sorteada = rifa.estado === 'FINALIZADA';

  return (
    <article
      className={`brillo flex flex-col overflow-hidden rounded-2xl border border-tinta/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${acento}`}
    >
      <header className="flex items-center gap-3 bg-(--acento) px-4 py-3 text-(--sobre-acento)">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-(--acento-texto)">
          <Icono className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 leading-tight font-extrabold">{rifa.nombre}</h2>
          <p className="text-xs font-semibold">{texto}</p>
        </div>
        <strong className="shrink-0 font-titulo text-lg font-extrabold tabular-nums">
          {formatearBs(multiplicarMontoBs(rifa.precioTicket, numeros.length))}
        </strong>
      </header>
      <div className="relative h-0 border-t-2 border-dashed border-white">
        <span className="absolute -top-2 -left-2 size-4 rounded-full bg-nube" />
        <span className="absolute -top-2 -right-2 size-4 rounded-full bg-nube" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <ul className="flex flex-wrap gap-1.5" aria-label="Números">
          {numeros.map((n) => (
            <li
              key={n}
              className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-(--acento)/18 px-2 font-titulo font-extrabold tabular-nums"
            >
              {n}
            </li>
          ))}
        </ul>
        {situacion === 'reservado' && <TiempoReserva hasta={reservadoHasta} />}
        <footer className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-tinta/10 pt-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-tinta/70">
            <CalendarClock className="size-4 text-(--acento-texto)" aria-hidden="true" />
            {sorteada
              ? 'Rifa sorteada o cerrada'
              : tiempoRestante(rifa.fechaFin) === 'Cerrada'
                ? 'Cerrada, espera el sorteo'
                : `Cierra en ${tiempoRestante(rifa.fechaFin)}`}
          </p>
          <div className="flex flex-wrap gap-2">
            {situacion !== 'anulado' && (
              <Button size="sm" variant="amber" onClick={() => onBoleto(grupo)}>
                <TicketCheck /> Boleto
              </Button>
            )}
            {situacion === 'reservado' && (
              <>
                <Button size="sm" variant="secondary" onClick={() => onLiberar(grupo)}>
                  <Undo2 /> Liberar
                </Button>
                <Button size="sm" onClick={() => onPagar(grupo)}>
                  <HandCoins /> Pagar
                </Button>
              </>
            )}
            {situacion === 'verificando' && (
              <Button size="sm" variant="secondary" to="/mis-pagos">
                <CreditCard /> Ver el pago
              </Button>
            )}
            {situacion !== 'reservado' && (
              <Button
                size="sm"
                to={sorteada ? `/rifas/${rifa.rifaId}/resultado` : `/rifas/${rifa.rifaId}`}
              >
                {sorteada ? <Trophy /> : <Eye />} {sorteada ? 'Ver resultado' : 'Ver rifa'}
              </Button>
            )}
          </div>
        </footer>
      </div>
    </article>
  );
}
