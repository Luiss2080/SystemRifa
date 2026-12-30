import { useState } from 'react';
import { ArrowRight, Dices, EyeOff, Grid3x3, History, SearchCheck, ShieldCheck, Trophy } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const COMPROMISOS = [
  { icono: Grid3x3, acento: 'acento-verde', tono: 'verde', titulo: 'Un número, una persona', resumen: 'No se puede vender dos veces.', detalle: ['Cada número existe una sola vez dentro de su rifa y la base de datos rechaza duplicados.', 'Si dos personas lo piden a la vez, solo una reserva queda registrada.', 'Una reserva sin pago se libera sola al cumplirse los 15 minutos.'] },
  { icono: SearchCheck, acento: 'acento-ambar', tono: 'amber', titulo: 'Pagos verificados', resumen: 'Una persona revisa cada comprobante.', detalle: ['Registras el método y la referencia de tu pago.', 'Administración la compara y la confirma o rechaza con un motivo.', 'Solo los números con pago confirmado entran al sorteo.'] },
  { icono: Dices, acento: 'acento-petroleo', tono: 'emerald', titulo: 'Sorteo al azar', resumen: 'Nadie elige al ganador a mano.', detalle: ['El sistema usa un generador criptográfico para elegir entre los números vendidos.', 'Un número premiado sale del sorteo: no puede ganar dos veces.', 'Se sortea al llegar la fecha o al venderse todo. Adelantarlo solo lo puede hacer administración, con un motivo escrito.'] },
  { icono: Trophy, acento: 'acento-verde', tono: 'verde', titulo: 'Resultado público', resumen: 'Cualquiera puede consultarlo.', detalle: ['Se publica el número ganador, el premio y la fecha del sorteo.', 'Cada rifa finalizada conserva su página de resultado.', 'También se ve si el premio ya fue entregado.'] },
  { icono: EyeOff, acento: 'acento-ambar', tono: 'amber', titulo: 'Datos protegidos', resumen: 'En público solo se ve tu alias.', detalle: ['Los resultados muestran tu alias y tus iniciales, nunca tu correo ni tu teléfono.', 'Tu contraseña se guarda cifrada; nadie del equipo puede leerla.', 'No vendemos ni compartimos tus datos con fines publicitarios.'] },
  { icono: History, acento: 'acento-petroleo', tono: 'emerald', titulo: 'Acciones con registro', resumen: 'Queda anotado quién hizo qué.', detalle: ['Los sorteos y las decisiones de administración quedan en un registro interno.', 'El registro guarda la persona, la fecha y el detalle de la acción.', 'Sirve para revisar cualquier reclamo con datos, no con suposiciones.'] },
];

/** Garantías en tarjetas. Cada una abre una ventana con el detalle. */
export function Compromisos() {
  const [abierto, setAbierto] = useState(null);

  return (
    <section className="tono-verde seccion">
      <Titulo etiqueta="Garantías" icon={ShieldCheck} titulo="Seis reglas que" resalte="siempre se cumplen" />
      <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {COMPROMISOS.map((item, i) => (
          <li key={item.titulo} style={{ '--i': i }} className={`revelar flex ${item.acento}`}>
            <button
              type="button"
              onClick={() => setAbierto(item)}
              className="brillo group flex w-full flex-col items-center gap-3 rounded-3xl border border-b-4 border-tinta/10 border-b-(--acento) bg-white p-5 text-center shadow-lg shadow-tinta/10 transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
            >
              <span className="flex size-15 shrink-0 items-center justify-center rounded-2xl bg-(--acento) text-(--sobre-acento) shadow-lg transition duration-300 group-hover:scale-110 group-hover:-rotate-6">
                <item.icono className="size-7" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-titulo text-lg leading-tight font-extrabold">{item.titulo}</span>
                <span className="block text-sm text-tinta/75">{item.resumen}</span>
                <span className="mt-2 flex items-center justify-center gap-1 text-xs font-extrabold text-(--acento-texto)">
                  Ver el detalle
                  <ArrowRight className="size-3.5 transition group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Modal
        open={Boolean(abierto)}
        onClose={() => setAbierto(null)}
        title={abierto?.titulo}
        badge="Garantía"
        description={abierto?.resumen}
        icon={abierto?.icono}
        tone={abierto?.tono}
        maxWidth="max-w-lg"
        footer={
          <Button size="sm" onClick={() => setAbierto(null)}>
            Entendido
          </Button>
        }
      >
        <ol className={`escalonado space-y-2.5 ${abierto?.acento ?? ''}`}>
          {abierto?.detalle.map((punto, i) => (
            <li key={punto} className="flex items-center gap-3 rounded-2xl bg-(--acento)/12 p-3 text-sm">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-(--acento) font-extrabold text-(--sobre-acento)">
                {i + 1}
              </span>
              {punto}
            </li>
          ))}
        </ol>
      </Modal>
    </section>
  );
}
