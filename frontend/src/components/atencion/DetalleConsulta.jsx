import { useState } from 'react';
import { CheckCheck, CircleDot, Hourglass, NotebookPen, Save } from 'lucide-react';
import { ESTADOS, motivoPorId } from '../../datos/consultas.js';
import { atenderConsultaApi } from '../../features/atencion/atencionApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { formatearFecha, nombrePersona } from '../../utils/format.js';
import { Avatar } from '../ui/Avatar.jsx';
import { Button } from '../ui/Button.jsx';
import { Copiar } from '../ui/Copiar.jsx';
import { Textarea } from '../ui/Input.jsx';
import { ResponderConsulta } from './ResponderConsulta.jsx';

const CLAVES = [['admin-consultas'], ['contador', 'consultas'], ['mis-consultas']];
const ASPECTO = {
  NUEVA: [CircleDot, 'aria-checked:bg-ambar'],
  EN_PROCESO: [Hourglass, 'aria-checked:bg-petroleo aria-checked:text-white'],
  RESUELTA: [CheckCheck, 'aria-checked:bg-verde'],
};

/** Una consulta completa: mensaje, estado, respuesta y nota interna. */
export function DetalleConsulta({ consulta }) {
  const { consultaId, nombre, contacto, motivo, mensaje, estado, creadoEn, atendidaEn } = consulta;
  const [nota, setNota] = useState(consulta.notaInterna ?? '');
  const [ocupado, ejecutar] = useAccion(CLAVES);
  const { icono: Icono, texto: tema } = motivoPorId(motivo);

  const atender = (cambios, exito) =>
    ejecutar(() => atenderConsultaApi(consultaId, cambios), {
      exito,
      error: 'No se guardó el cambio',
    });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Avatar nombre={nombre} />
        <div className="min-w-0 flex-1">
          <p className="font-extrabold wrap-anywhere">{nombre}</p>
          <p className="flex items-center gap-2 text-sm text-tinta/75">
            <span className="min-w-0 truncate">{contacto}</span>
            <Copiar valor={contacto} className="size-7" />
          </p>
        </div>
        <p className="flex items-center gap-1.5 rounded-full bg-(--acento)/15 px-3 py-1.5 text-xs font-extrabold text-(--acento-texto)">
          <Icono className="size-4" aria-hidden="true" /> {tema}
        </p>
      </div>

      <blockquote className="animate-aparecer rounded-2xl rounded-tl-md bg-petroleo/10 p-4 text-sm whitespace-pre-line wrap-anywhere">
        {mensaje}
        <footer className="mt-2 text-xs text-tinta/65">
          {formatearFecha(creadoEn)}
          {consulta.usuario ? `, desde la cuenta @${consulta.usuario.alias}` : ', sin cuenta'}
        </footer>
      </blockquote>

      <div role="radiogroup" aria-label="Estado de la consulta" className="grid grid-cols-3 gap-2">
        {ESTADOS.map(({ id, texto }) => {
          const [IconoEstado, color] = ASPECTO[id];
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={id === estado}
              disabled={ocupado}
              onClick={() => id !== estado && atender({ estado: id }, ['Estado actualizado', texto])}
              className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border border-tinta/15 bg-white text-xs font-extrabold transition duration-300 hover:-translate-y-0.5 hover:shadow-md aria-checked:border-transparent aria-checked:shadow-md ${color}`}
            >
              <IconoEstado className="size-4" aria-hidden="true" /> {texto}
            </button>
          );
        })}
      </div>

      <ResponderConsulta
        consulta={consulta}
        onAbrir={() => estado === 'NUEVA' && atender({ estado: 'EN_PROCESO' }, ['Consulta en proceso', nombre])}
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          atender({ notaInterna: nota }, ['Nota guardada', 'Solo la ve quien atiende las consultas.']);
        }}
        className="acento-ambar space-y-2.5 rounded-2xl bg-ambar/15 p-3.5"
      >
        <p className="flex items-center gap-1.5 text-xs font-bold">
          <NotebookPen className="size-4 text-(--acento-texto)" aria-hidden="true" /> Nota interna
        </p>
        <Textarea
          id={`nota-${consultaId}`}
          aria-label="Nota interna"
          rows={2}
          maxLength={2000}
          placeholder="Solo la ve quien atiende las consultas."
          value={nota}
          onChange={(e) => setNota(e.target.value)}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-tinta/70">
            {consulta.responsable ? `Atiende ${nombrePersona(consulta.responsable)}` : 'Nadie la atendió todavía'}
            {atendidaEn && `. Resuelta el ${formatearFecha(atendidaEn)}`}
          </p>
          <Button
            type="submit"
            size="sm"
            loading={ocupado}
            disabled={nota.trim() === (consulta.notaInterna ?? '')}
          >
            <Save /> Guardar nota
          </Button>
        </div>
      </form>
    </div>
  );
}
