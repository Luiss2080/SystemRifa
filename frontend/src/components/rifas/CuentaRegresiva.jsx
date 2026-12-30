import { useFalta } from '../../hooks/useFalta.js';

const dos = (n) => String(n).padStart(2, '0');

/** Días, horas, minutos y segundos hasta el cierre de una rifa. */
export function CuentaRegresiva({ hasta }) {
  const segundos = Math.floor(useFalta(hasta) / 1000);
  const partes = [
    ['días', Math.floor(segundos / 86_400)],
    ['horas', Math.floor(segundos / 3600) % 24],
    ['min', Math.floor(segundos / 60) % 60],
    ['seg', segundos % 60],
  ];
  return (
    <div role="timer" className="grid grid-cols-4 gap-2">
      {partes.map(([nombre, valor]) => (
        <span key={nombre} className="rounded-2xl bg-white py-2.5 text-center text-tinta shadow-lg">
          <strong className="block font-titulo text-2xl leading-none font-extrabold tabular-nums sm:text-3xl">
            {dos(valor)}
          </strong>
          <span className="text-[11px] font-bold text-tinta/65">{nombre}</span>
        </span>
      ))}
    </div>
  );
}

const MINUTOS_URGENTE = 5;

/** Tiempo que le queda a una reserva, con barra que se agota. */
export function TiempoReserva({ hasta, minutos = 15 }) {
  const falta = useFalta(hasta);
  const segundos = Math.floor(falta / 1000);
  const urgente = segundos < MINUTOS_URGENTE * 60;
  return (
    <div role="timer">
      <p className="flex items-center justify-between text-xs font-bold">
        <span>{segundos > 0 ? 'Tu reserva vence en' : 'La reserva venció'}</span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-sm font-extrabold tabular-nums ${urgente ? 'bg-rose-600 text-white' : 'bg-ambar text-tinta'}`}
        >
          {dos(Math.floor(segundos / 60))}:{dos(segundos % 60)}
        </span>
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-tinta/10">
        <span
          className={`block h-full rounded-full transition-[width] duration-1000 ease-linear ${urgente ? 'bg-rose-600' : 'bg-ambar'}`}
          style={{ width: `${Math.min(100, (falta / (minutos * 60_000)) * 100)}%` }}
        />
      </div>
    </div>
  );
}
