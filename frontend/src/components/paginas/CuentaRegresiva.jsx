import { useEffect, useState } from 'react';

const SEGUNDO = 1000;

function partes(fecha, ahora) {
  const s = Math.max(0, Math.floor((new Date(fecha) - ahora) / SEGUNDO));
  return [
    ['días', Math.floor(s / 86_400)],
    ['horas', Math.floor(s / 3600) % 24],
    ['min', Math.floor(s / 60) % 60],
    ['seg', s % 60],
  ];
}

/** Días, horas, minutos y segundos que faltan para una fecha. */
export function CuentaRegresiva({ fecha }) {
  const [ahora, setAhora] = useState(Date.now);

  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), SEGUNDO);
    return () => clearInterval(id);
  }, []);

  return (
    <div role="timer" className="grid grid-cols-4 gap-2">
      {partes(fecha, ahora).map(([nombre, valor]) => (
        <span key={nombre} className="rounded-2xl bg-white px-2 py-2.5 text-center text-tinta shadow-lg">
          <strong
            key={valor}
            className="block animate-aparecer font-titulo text-2xl leading-none font-extrabold tabular-nums sm:text-3xl"
          >
            {String(valor).padStart(2, '0')}
          </strong>
          <span className="text-[11px] font-bold text-tinta/65">{nombre}</span>
        </span>
      ))}
    </div>
  );
}
