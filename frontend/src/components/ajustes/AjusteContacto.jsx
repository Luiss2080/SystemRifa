import { Clock, Headset, Mail, MapPin, Phone } from 'lucide-react';
import { CONTACTO, telefonoLegible } from '../../datos/contacto.js';
import { PERFILES } from '../../datos/redes.js';
import { formatoHora, textoHorario } from '../../utils/horario.js';
import { Interruptor } from '../admin/Interruptor.jsx';
import { LogoWhatsApp } from '../asistente/LogoWhatsApp.jsx';
import { BrandLogo } from '../ui/BrandLogo.jsx';
import { Input } from '../ui/Input.jsx';
import { LogoRed } from '../ui/Redes.jsx';
import { Select } from '../ui/Select.jsx';
import { MarcoAjuste } from './MarcoAjuste.jsx';
import { useFormularioAjuste } from './useFormularioAjuste.js';

/** Cada perfil con su logotipo como icono del campo. */
const PERFILES_CAMPO = PERFILES.map((red) => ({
  ...red,
  Icono: ({ className }) => <LogoRed red={red} className={className} />,
}));
const DIAS = [
  ['semana', 'Lunes a viernes'],
  ['sabado', 'Sábados'],
  ['domingo', 'Domingos'],
];
const horas = (desde, hasta) =>
  Array.from({ length: hasta - desde + 1 }, (_, i) => ({
    value: desde + i,
    label: formatoHora(desde + i),
  }));

/** Canales de atención que aparecen en el pie, Contacto, WhatsApp y Boli. */
export function AjusteContacto({ guardado }) {
  const formulario = useFormularioAjuste('contacto', CONTACTO, guardado);
  const { valor, errores, cambiar } = formulario;
  const campo = (name, label, icon, resto) => (
    <Input
      name={name}
      label={label}
      icon={icon}
      value={valor[name] ?? ''}
      onChange={(e) => cambiar(name, e.target.value)}
      error={errores[name]}
      {...resto}
    />
  );

  return (
    <MarcoAjuste
      formulario={formulario}
      icon={Headset}
      title="Datos de contacto"
      subtitle="Se usan en el pie, Contacto, WhatsApp y Boli"
      accent="petroleo"
      vistaPrevia={<Vista contacto={valor} />}
    >
      <div className="grid gap-3.5 sm:grid-cols-2">
        {campo('whatsapp', 'WhatsApp', Phone, { inputMode: 'numeric', maxLength: 15, helperText: 'Con el código del país, sin espacios.' })}
        {campo('correo', 'Correo', Mail, { type: 'email', maxLength: 120 })}
      </div>
      {campo('ciudad', 'Dirección o ciudad', MapPin, { maxLength: 160 })}
      <fieldset>
        <legend className="text-[13px] font-bold text-tinta/85">Horario de atención</legend>
        <ul className="mt-1.5 space-y-2">
          {DIAS.map(([dia, nombre]) => (
            <Dia
              key={dia}
              nombre={nombre}
              turno={valor.horario[dia]}
              onChange={(turno) => cambiar('horario', { ...valor.horario, [dia]: turno })}
            />
          ))}
        </ul>
        {errores.horario && <p className="mt-1.5 text-xs font-semibold text-rose-700">{errores.horario}</p>}
      </fieldset>
      <div className="grid gap-3.5 sm:grid-cols-2">
        {PERFILES_CAMPO.map(({ id, nombre, Icono, ejemplo }) => (
          <div key={id}>{campo(id, nombre, Icono, { placeholder: ejemplo, maxLength: 200 })}</div>
        ))}
      </div>
    </MarcoAjuste>
  );
}

function Dia({ nombre, turno, onChange }) {
  return (
    <li className="flex min-h-13 flex-wrap items-center gap-3 rounded-xl bg-(--acento)/8 px-3 py-2">
      <Interruptor
        activo={Boolean(turno)}
        etiqueta={`Atender: ${nombre}`}
        onChange={(activo) => onChange(activo ? [8, 18] : null)}
      />
      <strong className="flex-1 text-sm whitespace-nowrap">{nombre}</strong>
      {turno ? (
        <span className="flex items-center gap-2 text-xs">
          <Select
            size="sm"
            aria-label={`${nombre}: abre`}
            value={turno[0]}
            options={horas(0, 23)}
            onValueChange={(abre) => onChange([abre, Math.max(abre + 1, turno[1])])}
            className="w-24"
          />
          a
          <Select
            size="sm"
            aria-label={`${nombre}: cierra`}
            value={turno[1]}
            options={horas(turno[0] + 1, 24)}
            onValueChange={(cierra) => onChange([turno[0], cierra])}
            className="w-24"
          />
        </span>
      ) : (
        <span className="text-xs font-bold text-tinta/65">Sin atención</span>
      )}
    </li>
  );
}

function Vista({ contacto }) {
  const datos = [
    [MapPin, contacto.ciudad],
    [Mail, contacto.correo],
    [LogoWhatsApp, telefonoLegible(contacto.whatsapp)],
    [Clock, textoHorario(contacto.horario)],
  ];
  const redes = PERFILES.filter(({ id }) => contacto[id]);
  return (
    <div className="noche flex-1 rounded-2xl p-5">
      <BrandLogo dark />
      <ul className="mt-4 space-y-3 text-sm text-white/85">
        {datos.map(([Icono, texto], i) => (
          <li key={i} className="flex gap-2.5">
            <Icono className="mt-0.5 size-4 shrink-0 text-ambar" aria-hidden="true" />
            <span className="min-w-0 wrap-anywhere">{texto || '…'}</span>
          </li>
        ))}
      </ul>
      {redes.length > 0 && (
        <ul className="mt-4 flex gap-2">
          {redes.map((red) => (
            <li
              key={red.id}
              title={red.nombre}
              className={`flex size-9 animate-brotar items-center justify-center rounded-full ring-1 ring-white/35 ${red.fondo}`}
            >
              <LogoRed red={red} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
