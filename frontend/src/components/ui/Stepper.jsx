import { Check } from 'lucide-react';

/** Progreso paso a paso. `steps` es una lista de `{ label, hint }`. */
export function StepIndicator({ steps = [], currentStep = 0 }) {
  return (
    <ol
      className="grid gap-2 sm:grid-flow-col sm:auto-cols-fr"
      aria-label="Progreso del proceso"
    >
      {steps.map(({ label, hint }, i) => {
        const hecho = i < currentStep;
        const activo = i === currentStep;
        return (
          <li
            key={label}
            aria-current={activo ? 'step' : undefined}
            className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 transition duration-300 ${
              activo
                ? 'border-(--acento) bg-(--acento) text-(--sobre-acento) shadow-lg shadow-tinta/15'
                : hecho
                  ? 'border-(--acento)/40 bg-(--acento)/10'
                  : 'border-tinta/10 bg-white text-tinta/60'
            }`}
          >
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-full font-titulo text-sm font-extrabold ${
                hecho ? 'bg-(--acento) text-(--sobre-acento)' : 'bg-white text-tinta shadow-sm'
              }`}
            >
              {hecho ? <Check className="size-4" /> : i + 1}
            </span>
            <div className="min-w-0">
              <p className="text-xs leading-tight font-extrabold">{label}</p>
              {hint && <p className="text-[11px] leading-tight opacity-85">{hint}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
