import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Clock, Dices, ShieldCheck, ShoppingCart, Trash2, X } from 'lucide-react';
import { formatearBs, multiplicarMontoBs } from '../../utils/format.js';
import { Bolillo } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';
import { MAX_NUMEROS } from './useSeleccion.js';

const COLORES = ['verde', 'ambar', 'petroleo'];

/** Números elegidos y total. En el teléfono, además, una barra fija abajo. */
export function ResumenCompra({ rifa, seleccion, abierta, autenticado, reservando, onReservar }) {
  const { pathname } = useLocation();
  const { elegidos, alternar, alAzar, limpiar, puedeSumar } = seleccion;
  const total = formatearBs(multiplicarMontoBs(rifa.precioTicket, elegidos.length));
  const hay = elegidos.length > 0;

  return (
    <aside className="overflow-hidden rounded-3xl border border-tinta/10 bg-white shadow-xl shadow-tinta/10 lg:sticky lg:top-24 lg:self-start">
      <header className="noche flex items-center justify-between px-4 py-3.5 sm:px-5">
        <h2 className="flex items-center gap-2.5 font-titulo text-lg font-extrabold">
          <ShoppingCart className="size-5 text-ambar" aria-hidden="true" /> Tu compra
        </h2>
        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold tabular-nums">
          {elegidos.length} de {MAX_NUMEROS}
        </span>
      </header>

      <div className="p-4 sm:p-5">
        {!abierta && (
          <p className="py-6 text-center text-sm text-tinta/70">Esta rifa ya no recibe reservas.</p>
        )}
        {abierta && !hay && (
          <div className="flex flex-col items-center gap-3 py-3 text-center">
            <span className="flex -space-x-2">
              {[7, 23, 15].map((n, i) => (
                <Bolillo key={n} numero={n} color={COLORES[i]} className="animate-flotar" />
              ))}
            </span>
            <p className="text-sm text-tinta/75">
              Toca los números libres del tablero o deja que la suerte elija por ti.
            </p>
            <Button size="sm" disabled={!puedeSumar} onClick={() => alAzar(1)}>
              <Dices /> Elegir uno al azar
            </Button>
          </div>
        )}
        {abierta && hay && (
          <>
            <ul className="flex flex-wrap gap-1.5">
              {elegidos.map((n) => (
                <li key={n} className="animate-brotar">
                  <button
                    type="button"
                    onClick={() => alternar(n)}
                    aria-label={`Quitar el número ${n}`}
                    className="group flex h-9 items-center gap-1 rounded-xl bg-ambar px-2.5 font-titulo font-extrabold tabular-nums transition hover:bg-rose-600 hover:text-white"
                  >
                    {n} <X className="size-3.5 opacity-60 group-hover:opacity-100" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={limpiar}
              className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-tinta/65 hover:text-rose-700"
            >
              <Trash2 className="size-3.5" aria-hidden="true" /> Quitar todos
            </button>
            <div className="mt-3 flex items-end justify-between border-t border-dashed border-tinta/25 pt-3">
              <p className="text-sm text-tinta/75">
                {elegidos.length} × {formatearBs(rifa.precioTicket)}
                <strong className="block text-tinta">Total</strong>
              </p>
              <strong
                key={total}
                className="animate-brotar font-titulo text-2xl leading-none font-extrabold tabular-nums"
              >
                {total}
              </strong>
            </div>
            <Button size="lg" className="mt-4 w-full" loading={reservando} onClick={onReservar}>
              {autenticado ? 'Reservar y pagar' : 'Ingresar para reservar'} <ArrowRight />
            </Button>
            {!autenticado && (
              <p className="mt-2.5 text-center text-xs text-tinta/70">
                Guardamos tu selección.{' '}
                <Link
                  to="/registro"
                  state={{ from: pathname }}
                  className="font-extrabold text-(--acento-texto) underline"
                >
                  Crear cuenta gratis
                </Link>
              </p>
            )}
          </>
        )}
        <ul className="mt-4 space-y-2 rounded-2xl bg-(--acento)/12 p-3 text-xs font-semibold text-tinta/80">
          <li className="flex gap-2">
            <Clock className="size-4 shrink-0 text-(--acento-texto)" aria-hidden="true" />
            Tus números quedan bloqueados 15 minutos mientras pagas.
          </li>
          <li className="flex gap-2">
            <ShieldCheck className="size-4 shrink-0 text-(--acento-texto)" aria-hidden="true" />
            Administración verifica cada pago antes del sorteo.
          </li>
        </ul>
      </div>

      {abierta && hay && (
        <div
          className={`fixed inset-x-0 bottom-0 z-20 flex animate-aparecer items-center justify-between gap-3 border-t-4 border-(--acento) bg-white py-3 pl-4 shadow-2xl lg:hidden ${autenticado ? 'pr-4' : 'pr-20'}`}
        >
          <p>
            <span className="block text-xs text-tinta/70">
              {elegidos.length} {elegidos.length === 1 ? 'número' : 'números'}
            </span>
            <strong className="font-titulo text-lg leading-none font-extrabold">{total}</strong>
          </p>
          <Button loading={reservando} onClick={onReservar}>
            {autenticado ? 'Reservar' : 'Ingresar'} <ArrowRight />
          </Button>
        </div>
      )}
    </aside>
  );
}
