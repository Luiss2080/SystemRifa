import { ArrowLeft, Clock, Mail, ShieldCheck } from 'lucide-react';
import { useAjustes } from '../../hooks/useAjustes.js';
import { atencionAhora } from '../../utils/horario.js';
import { LogoWhatsApp } from '../asistente/LogoWhatsApp.jsx';
import { Button } from '../ui/Button.jsx';

/** Ayuda para quien no puede entrar: la atiende una persona, con el mensaje ya escrito. */
export function RecuperarAcceso({ correo, onVolver }) {
  const { contacto, enlaceWhatsApp } = useAjustes();
  const { abierto } = atencionAhora(contacto.horario);
  const mensaje = `Hola, no puedo entrar a mi cuenta de Rifas Solidarias${correo ? ` (${correo})` : ''}.`;

  return (
    <div className="escalonado space-y-3.5">
      <p className="flex items-start gap-2.5 rounded-2xl bg-petroleo/8 p-3.5 text-sm text-tinta/85">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-petroleo" aria-hidden="true" />
        <span>
          Escríbenos desde el correo o el celular que registraste: así confirmamos que la cuenta es
          tuya y te damos una contraseña temporal. Nunca te pediremos la tuya.
        </span>
      </p>
      <Button
        href={enlaceWhatsApp(mensaje)}
        target="_blank"
        rel="noreferrer"
        size="lg"
        className="w-full"
      >
        <LogoWhatsApp /> Pedir ayuda por WhatsApp
      </Button>
      <Button
        href={`mailto:${contacto.correo}?subject=${encodeURIComponent('No puedo entrar a mi cuenta')}&body=${encodeURIComponent(mensaje)}`}
        variant="secondary"
        size="lg"
        className="w-full"
      >
        <Mail /> Escribir un correo
      </Button>
      <p className="text-center text-xs text-balance text-tinta/70">
        <strong
          className={`mb-0.5 flex items-center justify-center gap-1.5 ${abierto ? 'text-verde-oscuro' : 'text-ambar-oscuro'}`}
        >
          <Clock className="size-3.5" aria-hidden="true" />
          {abierto ? 'Atendiendo ahora' : 'Ahora está cerrado'}
        </strong>
        {contacto.textoHorario}
      </p>
      <button
        type="button"
        onClick={onVolver}
        className="mx-auto flex items-center gap-1.5 text-sm font-bold text-petroleo-oscuro transition hover:-translate-x-1"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver a ingresar
      </button>
    </div>
  );
}
