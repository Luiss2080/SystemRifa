import { useEffect, useRef } from 'react';
import { Check, Inbox, Mail, PenLine } from 'lucide-react';
import { motivoPorId } from '../../datos/consultas.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useAjustes } from '../../hooks/useAjustes.js';
import { LogoWhatsApp } from '../asistente/LogoWhatsApp.jsx';
import { Button } from '../ui/Button.jsx';
import { Confeti } from '../ui/Confeti.jsx';

/** Confirmación de una consulta guardada, con los otros canales por si es urgente. */
export function ConsultaEnviada({ consulta, onOtra }) {
  const caja = useRef(null);
  const { autenticado } = useAuth();
  const { contacto, enlaceWhatsApp } = useAjustes();
  const { nombre, contacto: respuesta, mensaje, motivo, numero } = consulta;
  const asunto = `${motivoPorId(motivo).texto}${numero ? ` (consulta ${numero})` : ''}`;
  const cuerpo = `Hola, soy ${nombre.trim()}. ${asunto}: ${mensaje.trim()}`;

  // El formulario era más alto: sin esto, en el celular la confirmación queda fuera de la vista.
  useEffect(() => caja.current.scrollIntoView({ block: 'center', behavior: 'smooth' }), []);

  return (
    <div
      ref={caja}
      role="status"
      className="relative flex min-h-96 flex-col items-center justify-center overflow-hidden rounded-2xl bg-(--acento)/12 px-5 py-7 text-center"
    >
      <Confeti />
      <span className="relative flex size-20 animate-brotar items-center justify-center rounded-full bg-verde shadow-xl shadow-tinta/20">
        <span className="absolute inset-0 animate-onda rounded-full border-2 border-verde" />
        <Check className="size-10 stroke-3" aria-hidden="true" />
      </span>
      <h3 className="mt-4 animate-aparecer font-titulo text-2xl font-extrabold">
        Recibimos tu consulta
      </h3>
      {numero && (
        <p className="mt-2 animate-saltar rounded-full bg-white px-4 py-1 text-sm font-extrabold shadow-sm">
          N.º {numero}
        </p>
      )}
      <p className="mt-3 max-w-md text-sm text-tinta/80">
        Administración la revisará y te responderá a <strong className="wrap-anywhere">{respuesta.trim()}</strong>.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {autenticado && (
          <Button size="sm" to="/ayuda#mis-consultas">
            <Inbox /> Ver mis consultas
          </Button>
        )}
        <Button size="sm" variant="secondary" onClick={onOtra}>
          <PenLine /> Escribir otra
        </Button>
      </div>
      <p className="mt-5 text-xs font-bold text-tinta/70">¿Es urgente? Escríbenos también por:</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <Button size="sm" variant="claro" href={enlaceWhatsApp(cuerpo)} target="_blank" rel="noreferrer">
          <LogoWhatsApp /> WhatsApp
        </Button>
        <Button
          size="sm"
          variant="claro"
          href={`mailto:${contacto.correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`}
        >
          <Mail /> Correo
        </Button>
      </div>
    </div>
  );
}
