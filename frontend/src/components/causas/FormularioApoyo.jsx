import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Clock, HeartHandshake, LogIn, Send } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { enviarApoyo, getMisApoyos } from '../../features/comunidad/comunidadApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { Button } from '../ui/Button.jsx';
import { Textarea } from '../ui/Input.jsx';

const MINIMO = 5;
const MAXIMO = 280;
const IDEAS = ['¡Mucha fuerza!', 'Gracias por lo que hacen.', 'Ojalá lleguen pronto a la meta.'];

/** Caja para escribir a una causa. Lo enviado se publica después de revisarlo. */
export function FormularioApoyo({ causaId }) {
  const { autenticado, usuario } = useAuth();
  const { pathname } = useLocation();
  const [texto, setTexto] = useState('');
  const [ocupado, ejecutar] = useAccion([['mis-apoyos'], ['admin-apoyos'], ['contador', 'apoyos']]);
  const { data } = useQuery({
    queryKey: ['mis-apoyos'],
    queryFn: getMisApoyos,
    enabled: autenticado,
  });
  const enRevision = (data?.items ?? []).filter(
    (m) => m.causa.causaId === causaId && m.estado === 'PENDIENTE',
  );
  const largo = texto.trim().length;

  async function enviar(e) {
    e.preventDefault();
    const hecho = await ejecutar(() => enviarApoyo({ causaId, texto: texto.trim() }), {
      exito: ['Mensaje enviado', 'Se publicará cuando administración lo revise.'],
      error: 'No se pudo enviar',
    });
    if (hecho) setTexto('');
  }

  return (
    <div className="rounded-3xl border border-b-4 border-tinta/10 border-b-(--acento) bg-white p-5 shadow-xl shadow-tinta/10">
      <div className="flex items-center gap-3">
        <span className="flex size-11 shrink-0 animate-flotar items-center justify-center rounded-2xl bg-(--acento) text-(--sobre-acento)">
          <HeartHandshake className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-extrabold">Deja tu mensaje</h3>
          <p className="text-xs text-tinta/70">
            {autenticado
              ? `Se verá solo tu alias: @${usuario.alias}`
              : 'En público solo se ve tu alias.'}
          </p>
        </div>
      </div>

      {autenticado ? (
        <form onSubmit={enviar} className="mt-4 space-y-3">
          <Textarea
            name="apoyo"
            aria-label="Tu mensaje de apoyo"
            rows={4}
            maxLength={MAXIMO}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Escribe unas palabras para esta causa…"
          />
          <div className="flex flex-wrap gap-1.5">
            {IDEAS.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => setTexto(idea)}
                className="rounded-full bg-(--acento)/15 px-3 py-1 text-xs font-bold text-(--acento-texto) transition hover:bg-(--acento) hover:text-(--sobre-acento)"
              >
                {idea}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-tinta/10" aria-hidden="true">
              <span
                className="block h-full rounded-full bg-(--acento) transition-[width] duration-300"
                style={{ width: `${(texto.length / MAXIMO) * 100}%` }}
              />
            </div>
            <span className="text-xs font-bold text-tinta/70 tabular-nums">
              {texto.length}/{MAXIMO}
            </span>
            <Button type="submit" size="sm" loading={ocupado} disabled={ocupado || largo < MINIMO}>
              <Send /> Enviar
            </Button>
          </div>
        </form>
      ) : (
        <div className="mt-4 rounded-2xl bg-(--acento)/12 p-4 text-center">
          <p className="text-sm font-semibold">
            Ingresa con tu cuenta para escribirle a esta causa.
          </p>
          <Button to="/login" state={{ from: pathname }} size="sm" className="mt-3">
            <LogIn /> Ingresar y escribir
          </Button>
        </div>
      )}

      {enRevision.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-tinta/10 pt-3">
          {enRevision.map((m) => (
            <li key={m.mensajeId} className="flex animate-aparecer gap-2 text-xs text-tinta/75">
              <Clock className="size-4 shrink-0 text-ambar-oscuro" aria-hidden="true" />
              <span className="min-w-0 break-words">
                <strong className="text-ambar-oscuro">En revisión:</strong> {m.texto}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
