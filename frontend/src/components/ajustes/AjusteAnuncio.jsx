import { CalendarDays, Check, Megaphone, MousePointerClick } from 'lucide-react';
import { MENU_WEB } from '../../datos/menuWeb.js';
import { aDatetimeLocalLaPaz } from '../../utils/format.js';
import { Interruptor } from '../admin/Interruptor.jsx';
import { Input, Textarea } from '../ui/Input.jsx';
import { Select } from '../ui/Select.jsx';
import { Anuncio } from './Anuncio.jsx';
import { MarcoAjuste } from './MarcoAjuste.jsx';
import { useFormularioAjuste } from './useFormularioAjuste.js';

const VACIO = {
  texto: '',
  enlace: '',
  boton: '',
  color: 'verde',
  desde: '',
  hasta: '',
  activo: true,
};
const COLORES = [
  ['verde', 'Verde', 'bg-verde text-tinta'],
  ['ambar', 'Ámbar', 'bg-ambar text-tinta'],
  ['petroleo', 'Petróleo', 'bg-petroleo text-white'],
];
const PAGINAS = [
  { value: '', label: 'Sin enlace' },
  ...MENU_WEB.flatMap(({ enlaces }) => enlaces.map(({ to, texto }) => ({ value: to, label: texto }))),
];

function situacion({ activo, desde, hasta }) {
  const hoy = aDatetimeLocalLaPaz(new Date().toISOString()).slice(0, 10);
  if (!activo) return 'Está apagado: no se mostrará en la web.';
  if (hasta && hasta < hoy) return 'La fecha final ya pasó: no se mostrará.';
  if (desde && desde > hoy) return 'Se mostrará desde la fecha de inicio.';
  return 'Al guardar, se mostrará en la parte superior de la web.';
}

/** Barra de anuncio de la web, con vista previa. */
export function AjusteAnuncio({ guardado }) {
  const formulario = useFormularioAjuste('anuncio', VACIO, guardado);
  const { valor, errores, cambiar } = formulario;
  const alEscribir = (e) => cambiar(e.target.name, e.target.value);

  return (
    <MarcoAjuste
      formulario={formulario}
      icon={Megaphone}
      title="Anuncio"
      subtitle="Una barra de color sobre el menú de la web"
      accent="ambar"
      vistaPrevia={
        <div className="flex-1">
          <div className="overflow-hidden rounded-2xl border border-tinta/15 shadow-lg shadow-tinta/10">
            <div inert>
              <Anuncio key={valor.color} {...valor} texto={valor.texto || 'Aquí se verá tu anuncio'} />
            </div>
            <div className="flex items-center gap-2 bg-white p-3" aria-hidden="true">
              <span className="size-7 rounded-lg bg-verde" />
              <span className="h-2.5 w-24 rounded-full bg-tinta/15" />
              <span className="ml-auto h-7 w-20 rounded-full bg-ambar" />
            </div>
            <div className="noche h-24" />
          </div>
          <p className="mt-3 rounded-xl bg-(--acento)/10 px-3 py-2 text-xs font-bold">{situacion(valor)}</p>
        </div>
      }
    >
      <div className="flex items-center justify-between gap-3 rounded-xl bg-(--acento)/12 px-3.5 py-2.5">
        <strong className="text-sm">Mostrar el anuncio</strong>
        <Interruptor
          activo={valor.activo}
          etiqueta="Mostrar el anuncio"
          onChange={(activo) => cambiar('activo', activo)}
        />
      </div>
      <Textarea
        name="texto"
        label="Texto"
        rows={2}
        maxLength={160}
        required
        helperText={`${valor.texto.length} de 160 letras`}
        value={valor.texto}
        onChange={alEscribir}
        error={errores.texto}
      />
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Select
          name="enlace"
          label="Página que abre"
          options={PAGINAS}
          value={valor.enlace}
          onValueChange={(enlace) => cambiar('enlace', enlace)}
          error={errores.enlace}
        />
        <Input
          name="boton"
          label="Texto del botón"
          icon={MousePointerClick}
          maxLength={30}
          placeholder="Ver más"
          disabled={!valor.enlace}
          value={valor.boton}
          onChange={alEscribir}
          error={errores.boton}
        />
        {[
          ['desde', 'Desde (opcional)'],
          ['hasta', 'Hasta (opcional)'],
        ].map(([campo, label]) => (
          <Input
            key={campo}
            type="date"
            name={campo}
            label={label}
            icon={CalendarDays}
            value={valor[campo]}
            onChange={alEscribir}
            error={errores[campo]}
          />
        ))}
      </div>
      <fieldset>
        <legend className="text-[13px] font-bold text-tinta/85">Color</legend>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {COLORES.map(([id, nombre, clases]) => (
            <label
              key={id}
              className={`group flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-sm font-extrabold transition hover:-translate-y-0.5 has-checked:shadow-lg has-checked:ring-3 has-checked:ring-tinta/70 has-focus-visible:ring-4 ${clases}`}
            >
              <input
                type="radio"
                name="color"
                value={id}
                checked={valor.color === id}
                onChange={alEscribir}
                className="sr-only"
              />
              <Check className="hidden size-4 animate-brotar group-has-checked:block" aria-hidden="true" />
              {nombre}
            </label>
          ))}
        </div>
      </fieldset>
    </MarcoAjuste>
  );
}
