import { useState } from 'react';
import { CreditCard, Gift, Mail, Megaphone, MessageSquareText, Trophy, UserRound } from 'lucide-react';
import { CONTACTO, enlaceWhatsApp } from '../../datos/contacto.js';
import { Boli } from '../asistente/Boli.jsx';
import { LogoWhatsApp } from '../asistente/LogoWhatsApp.jsx';
import { Button } from '../ui/Button.jsx';
import { Input, Textarea } from '../ui/Input.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const MOTIVOS = [
  { id: 'pago', texto: 'Mi pago', icono: CreditCard, asunto: 'Consulta sobre un pago', ejemplo: 'Cuéntanos la rifa, la fecha y la referencia de tu comprobante.' },
  { id: 'premio', texto: 'Mi premio', icono: Trophy, asunto: 'Entrega de un premio', ejemplo: 'Indica la rifa y tu número ganador.' },
  { id: 'rifa', texto: 'Una rifa', icono: Gift, asunto: 'Consulta sobre una rifa', ejemplo: '¿Qué quieres saber de la rifa?' },
  { id: 'organizar', texto: 'Organizar', icono: Megaphone, asunto: 'Quiero organizar una rifa', ejemplo: 'Cuéntanos la causa, los premios y cuándo te gustaría empezar.' },
];

const MINIMO = 10;

/** Arma el mensaje y lo abre en WhatsApp o en el correo de la persona, listo para enviar. */
export function Mensaje() {
  const [motivoId, setMotivoId] = useState('pago');
  const [nombre, setNombre] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [revisado, setRevisado] = useState(false);
  const { asunto, ejemplo } = MOTIVOS.find(({ id }) => id === motivoId);
  const cuerpo = `Hola, soy ${nombre.trim() || '…'}. ${asunto}: ${mensaje.trim() || '…'}`;
  const errores = {
    nombre: nombre.trim() ? '' : 'Escribe tu nombre.',
    mensaje: mensaje.trim().length >= MINIMO ? '' : `Escribe al menos ${MINIMO} letras.`,
  };

  function enviar(e) {
    e.preventDefault();
    setRevisado(true);
    if (errores.nombre || errores.mensaje) return;
    if (e.nativeEvent.submitter?.value === 'correo') {
      window.location.href = `mailto:${CONTACTO.correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    } else {
      window.open(enlaceWhatsApp(cuerpo), '_blank', 'noreferrer');
    }
  }

  return (
    <section className="tono-ambar seccion">
      <Titulo etiqueta="Tu mensaje" icon={MessageSquareText} titulo="Cuéntanos" resalte="qué necesitas" />
      <div className="revelar mt-7 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <form
          noValidate
          onSubmit={enviar}
          className="space-y-4 rounded-3xl bg-white p-5 shadow-xl shadow-tinta/15 sm:p-7"
        >
          <fieldset>
            <legend className="text-[13px] font-bold text-tinta/85">Motivo</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MOTIVOS.map(({ id, texto, icono: Icono }) => (
                <label
                  key={id}
                  className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border border-tinta/15 p-3 text-sm font-extrabold transition duration-300 hover:-translate-y-0.5 has-checked:border-ambar has-checked:bg-ambar has-checked:shadow-lg has-focus-visible:ring-4 has-focus-visible:ring-ambar/30"
                >
                  <input
                    type="radio"
                    name="motivo"
                    value={id}
                    checked={id === motivoId}
                    onChange={() => setMotivoId(id)}
                    className="sr-only"
                  />
                  <Icono className="size-6 transition group-hover:scale-110" aria-hidden="true" />
                  {texto}
                </label>
              ))}
            </div>
          </fieldset>
          <Input
            name="nombre"
            label="Tu nombre"
            icon={UserRound}
            autoComplete="name"
            required
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            error={revisado ? errores.nombre : ''}
          />
          <Textarea
            name="mensaje"
            label="Mensaje"
            rows={4}
            required
            placeholder={ejemplo}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            error={revisado ? errores.mensaje : ''}
          />
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Button type="submit" value="whatsapp" size="lg">
              <LogoWhatsApp className="size-5" /> Abrir en WhatsApp
            </Button>
            <Button type="submit" value="correo" size="lg" variant="secondary">
              <Mail /> Enviar por correo
            </Button>
          </div>
        </form>

        <div className="noche relative isolate flex flex-col justify-between gap-5 overflow-hidden rounded-3xl p-5 shadow-xl shadow-tinta/20 sm:p-7">
          <p className="text-xs font-extrabold tracking-widest text-ambar uppercase">Así se verá</p>
          <p
            key={motivoId}
            className="max-h-60 animate-abrir overflow-y-auto rounded-3xl rounded-br-md bg-emerald-100 p-4 text-sm wrap-anywhere text-tinta shadow-xl"
          >
            {cuerpo}
          </p>
          <div className="flex items-center gap-4">
            <Boli className="size-20 shrink-0 animate-flotar" saluda />
            <p className="rounded-2xl rounded-bl-md bg-white/12 p-3 text-sm">
              Lo dejo listo en tu aplicación. Tú lo revisas y lo envías.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
