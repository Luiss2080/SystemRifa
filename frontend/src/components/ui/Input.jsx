import { forwardRef, useState } from 'react';
import { Eye, EyeOff, TriangleAlert } from 'lucide-react';
import { Campo, estiloCampo } from './Campo.jsx';

/** El navegador escribe las fechas en su idioma; aquí se leen siempre como día/mes/año. */
function textoFecha(tipo, valor) {
  if (!valor) return tipo === 'date' ? 'dd/mm/aaaa' : 'dd/mm/aaaa, hh:mm';
  const [fecha, hora] = valor.split('T');
  const dia = fecha.split('-').reverse().join('/');
  return hora ? `${dia}, ${hora.slice(0, 5)}` : dia;
}

export const Input = forwardRef(function Input(
  { label, labelRight, error, helperText, id, className = '', type, icon: Icono, ...props },
  ref
) {
  const campoId = id || props.name;
  const esClave = type === 'password';
  const esFecha = type === 'date' || type === 'datetime-local';
  const [visible, setVisible] = useState(false);
  const [mayusculas, setMayusculas] = useState(false);

  return (
    <Campo
      id={campoId}
      label={label}
      labelRight={labelRight}
      error={error}
      ayuda={helperText}
      required={props.required}
    >
      <div className="group relative">
        {Icono && (
          <Icono
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-tinta/45 transition group-focus-within:text-(--acento-texto)"
            aria-hidden="true"
          />
        )}
        {esFecha && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm group-focus-within:invisible ${props.value ? 'text-tinta' : 'text-tinta/50'}`}
          >
            {textoFecha(type, props.value)}
          </span>
        )}
        <input
          ref={ref}
          id={campoId}
          type={esClave && visible ? 'text' : type}
          aria-invalid={error ? true : undefined}
          className={`h-11 ${Icono ? 'pl-10' : 'pl-3.5'} ${esClave ? 'pr-11' : 'pr-3.5'} ${estiloCampo(error)} ${esFecha ? '[&:not(:focus)::-webkit-datetime-edit]:opacity-0' : ''} ${className}`}
          onKeyUp={esClave ? (e) => setMayusculas(e.getModifierState('CapsLock')) : undefined}
          {...props}
        />
        {esClave && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute inset-y-0 right-0 flex items-center px-3.5 text-tinta/50 transition hover:text-(--acento-texto)"
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
      {mayusculas && (
        <p role="status" className="flex items-center gap-1.5 text-xs font-bold text-ambar-oscuro">
          <TriangleAlert className="size-3.5" aria-hidden="true" /> Tienes las mayúsculas activadas.
        </p>
      )}
    </Campo>
  );
});

export function Textarea({ label, error, helperText, id, className = '', rows = 3, ...props }) {
  const campoId = id || props.name;
  return (
    <Campo id={campoId} label={label} error={error} ayuda={helperText} required={props.required}>
      <textarea
        id={campoId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        className={`px-3.5 py-2.5 ${estiloCampo(error)} ${className}`}
        {...props}
      />
    </Campo>
  );
}
