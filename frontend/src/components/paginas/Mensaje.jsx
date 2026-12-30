import { Inbox, MessageSquareText, Reply, Send } from 'lucide-react';
import { Boli } from '../asistente/Boli.jsx';
import { FormularioConsulta } from '../atencion/FormularioConsulta.jsx';
import { Chispas } from '../ui/Adornos.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const PASOS = [
  [Send, 'bg-verde text-tinta', 'Envías tu consulta', 'Queda guardada con un número para darle seguimiento.'],
  [Inbox, 'bg-ambar text-tinta', 'La recibe administración', 'Entra a la bandeja de consultas y una persona la revisa.'],
  [Reply, 'bg-petroleo text-white', 'Te respondemos', 'Por WhatsApp o correo, al contacto que nos dejes.'],
];

/** Formulario de contacto y lo que ocurre después de enviarlo. */
export function Mensaje() {
  return (
    <section className="tono-ambar seccion">
      <Titulo etiqueta="Tu mensaje" icon={MessageSquareText} titulo="Cuéntanos" resalte="qué necesitas" />
      <div className="revelar mt-7 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="overflow-hidden rounded-3xl bg-white p-5 shadow-xl shadow-tinta/15 sm:p-7">
          <FormularioConsulta />
        </div>

        <div className="noche relative isolate flex flex-col justify-between gap-5 overflow-hidden rounded-3xl p-5 shadow-xl shadow-tinta/20 sm:p-7">
          <Chispas />
          <ol className="space-y-4">
            {PASOS.map(([Icono, color, titulo, texto], i) => (
              <li key={titulo} className="revelar flex items-start gap-3.5" style={{ '--i': i }}>
                <span
                  className={`flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-lg ${color}`}
                >
                  <Icono className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-extrabold">{titulo}</h3>
                  <p className="text-sm text-white/80">{texto}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="flex items-center gap-4">
            <Boli className="size-20 shrink-0 animate-flotar" saluda />
            <p className="rounded-2xl rounded-bl-md bg-white/12 p-3 text-sm">
              Si es un pago, anota la referencia del comprobante: así es más fácil ubicarlo.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
