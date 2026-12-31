import { Banknote, Gift, Hourglass, Lock, Mail, Phone, Ticket, UserRound } from 'lucide-react';
import { formatearBs } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';
import { Modal } from '../ui/Modal.jsx';

function Numeros({ lista, clase }) {
  return lista.map((numero) => (
    <span
      key={numero}
      className={`flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-xs font-extrabold tabular-nums ${clase}`}
    >
      {numero}
    </span>
  ));
}

/** Números de una persona en cada rifa y, si corresponde, cómo contactarla. */
export function ParticipanteModal({ persona, onClose }) {
  const { contacto, premios, rifas } = persona;
  return (
    <Modal
      open
      onClose={onClose}
      title={`@${persona.alias}`}
      datos={[
        [Banknote, 'Aporte confirmado', formatearBs(persona.aporte)],
        [Ticket, 'Números pagados', rifas.reduce((n, r) => n + r.vendidos.length, 0)],
        [Hourglass, 'Reservados', rifas.reduce((n, r) => n + r.reservados.length, 0)],
        [Gift, 'Premios ganados', premios.length],
      ]}
      badge="Participante"
      icon={UserRound}
      tone="verde"
      maxWidth="max-w-xl"
    >
      <div className="space-y-3">
        {contacto ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-2xl bg-verde/15 p-3 text-sm">
            <strong className="w-full">{contacto.nombre}</strong>
            {contacto.telefono && (
              <a href={`tel:${contacto.telefono}`} className="flex items-center gap-1.5 font-bold hover:underline">
                <Phone className="size-4" aria-hidden="true" /> {contacto.telefono}
              </a>
            )}
            {contacto.email && (
              <a href={`mailto:${contacto.email}`} className="flex items-center gap-1.5 font-bold hover:underline">
                <Mail className="size-4" aria-hidden="true" /> {contacto.email}
              </a>
            )}
          </div>
        ) : (
          <p className="flex items-center gap-2.5 rounded-2xl bg-petroleo/10 p-3 text-sm">
            <Lock className="size-4 shrink-0 text-petroleo" aria-hidden="true" />
            Sus datos se muestran solo si gana y falta entregarle un premio.
          </p>
        )}
        {premios.map((premio) => (
          <p
            key={premio.nombre}
            className="flex items-center gap-2.5 rounded-2xl bg-ambar/20 p-3 text-sm font-bold"
          >
            <Gift className="size-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">Ganó: {premio.nombre}</span>
            <Badge color={premio.entregado ? 'emerald' : 'amber'}>
              {premio.entregado ? 'Entregado' : 'Por entregar'}
            </Badge>
          </p>
        ))}
        {rifas.map((rifa) => (
          <section key={rifa.rifaId} className="rounded-2xl border border-tinta/10 p-3">
            <header className="mb-2 flex items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold">{rifa.nombre}</h4>
              <Badge estado={rifa.estado} />
            </header>
            <div className="flex flex-wrap gap-1.5">
              <Numeros lista={rifa.vendidos} clase="bg-petroleo text-white" />
              <Numeros lista={rifa.reservados} clase="border-2 border-dashed border-ambar bg-ambar/15" />
            </div>
          </section>
        ))}
        <p className="flex flex-wrap gap-4 text-xs text-tinta/70">
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-petroleo" /> Pagado
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-full border-2 border-dashed border-ambar" /> Reservado
          </span>
        </p>
      </div>
    </Modal>
  );
}
