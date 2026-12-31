import { AtSign, CalendarClock, ClipboardList, Gift, PackageCheck, Phone, Ticket, Trophy, UserRound, Wallet } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { formatearBs, formatearFecha } from '../../utils/format.js';
import { Datos } from '../panel/Datos.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';

/** Ventana «Ver» de un premio sorteado: quién ganó, cómo ubicarlo y qué se anotó al entregar. */
export function FichaEntrega({ premio, onClose, onEntregar }) {
  const { nombre, rifa, ganador, valor, reclamado, datosEntrega, fechaSorteo, numeroTicketGanador } = premio;
  return (
    <Modal
      open
      onClose={onClose}
      icon={dibujoPremio(nombre)}
      badge="Premio sorteado"
      title={nombre}
      tone={reclamado ? 'verde' : 'amber'}
      datos={[
        [Ticket, 'Número ganador', numeroTicketGanador],
        [Wallet, 'Valor', valor ? formatearBs(valor) : 'Sin valor declarado'],
      ]}
      lado={
        <span className="rounded-full bg-white">
          <Badge color={reclamado ? 'emerald' : 'amber'}>{reclamado ? 'Entregado' : 'Por entregar'}</Badge>
        </span>
      }
      footer={
        <>
          <Button variant="secondary" to={`/rifas/${rifa.rifaId}/resultado`}>
            <Trophy /> Ver el resultado
          </Button>
          {!reclamado && (
            <Button onClick={onEntregar}>
              <PackageCheck /> Registrar entrega
            </Button>
          )}
        </>
      }
    >
      <Datos
        datos={[
          [UserRound, 'Ganó', ganador?.nombre ?? 'Sin datos'],
          [AtSign, 'Alias', ganador?.alias ?? 'Sin alias'],
          ...(ganador?.telefono ? [[Phone, 'Teléfono', ganador.telefono]] : []),
          [Gift, 'Rifa', rifa.nombre],
          [CalendarClock, 'Sorteo', formatearFecha(fechaSorteo)],
        ]}
      />
      <p className="mt-3 flex items-start gap-3 rounded-2xl border border-tinta/10 p-3.5 text-sm">
        <ClipboardList className="mt-0.5 size-4 shrink-0 text-(--acento-texto)" aria-hidden="true" />
        <span>
          <strong className="block">Datos de la entrega</strong>
          {datosEntrega || (reclamado ? 'No se anotaron datos.' : 'Se anotan al registrar la entrega.')}
        </span>
      </p>
    </Modal>
  );
}
