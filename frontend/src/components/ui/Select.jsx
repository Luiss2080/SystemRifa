import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { Campo, estiloCampo } from './Campo.jsx';

/** Lista desplegable. `onValueChange` recibe el valor tal como está en `options`. */
export function Select({
  label,
  error,
  helperText,
  id,
  options = [],
  placeholder,
  value,
  onChange,
  onValueChange,
  className = '',
  size = 'md',
  icon: Icono,
  ...props
}) {
  const propio = useId();
  const campoId = id || props.name || propio;

  function alCambiar(e) {
    const elegido = options.find((o) => String(o.value) === e.target.value);
    onValueChange?.(elegido ? elegido.value : '');
    onChange?.(e, elegido?.value);
  }

  return (
    <Campo
      id={campoId}
      label={label}
      error={error}
      ayuda={helperText}
      required={props.required}
      className={className}
    >
      <div className="relative">
        {Icono && (
          <Icono
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-(--acento-texto)"
            aria-hidden="true"
          />
        )}
        <select
          id={campoId}
          value={value ?? ''}
          onChange={alCambiar}
          className={`cursor-pointer appearance-none truncate pr-9 font-semibold ${Icono ? 'pl-10' : 'pl-3.5'} ${size === 'sm' ? 'h-9 text-xs' : 'h-11'} ${estiloCampo(error)}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={String(o.value)} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-tinta/55"
          aria-hidden="true"
        />
      </div>
    </Campo>
  );
}
