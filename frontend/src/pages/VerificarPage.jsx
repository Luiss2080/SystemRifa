import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Lock, MessageCircle, QrCode, ScanSearch, SearchX, ShieldCheck, Ticket } from 'lucide-react';
import { ESTADOS_BOLETO } from '../components/boleto/estadoBoleto.js';
import { ResultadoBoleto } from '../components/boleto/ResultadoBoleto.jsx';
import { useVerificacion } from '../components/boleto/useVerificacion.js';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { Bolillo, Chispas } from '../components/ui/Adornos.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { Select } from '../components/ui/Select.jsx';
import { Titulo } from '../components/ui/Titulo.jsx';
import { fotoCausa } from '../datos/fotos.js';
import { getCatalogoRifas, getResumenPublico } from '../features/rifas/publicApi.js';

const LEYENDA = ['libre', 'reservado', 'pagado', 'gano'];
const entero = (valor) => (/^\d{1,6}$/.test(valor ?? '') ? Number(valor) : 0);

export function VerificarPage() {
  const [params, setParams] = useSearchParams();
  const rifaId = entero(params.get('rifa'));
  const numero = entero(params.get('numero'));
  const consulta = useVerificacion(rifaId, numero);
  const noExiste = [400, 404].includes(consulta.error?.response?.status);

  return (
    <>
      <Portada
        titulo="Comprueba un boleto"
        resalte="en un segundo"
        miga="Verificar"
        icon={ScanSearch}
        foto={fotoCausa('educacion')}
        texto="Escanea el código del boleto o escribe la rifa y el número."
      />
      <section className="tono-petroleo seccion">
        <div className="revelar grid overflow-hidden rounded-3xl bg-white shadow-xl shadow-tinta/15 lg:grid-cols-[1fr_1.7fr]">
          <Formulario
            key={`${rifaId}-${numero}`}
            rifaId={rifaId}
            numero={numero}
            nombre={consulta.data?.rifa.nombre}
            cargando={consulta.isFetching}
            onVerificar={(rifa, num) =>
              setParams({ rifa, numero: num }, { preventScrollReset: true })
            }
          />
          <div
            aria-live="polite"
            className="noche relative isolate flex min-h-80 items-center justify-center overflow-hidden p-4 sm:p-6"
          >
            <Chispas />
            {!(rifaId && numero) && <Espera />}
            {consulta.isLoading && (
              <Bolillo numero={numero} color="ambar" className="size-28 animate-saltar text-4xl" />
            )}
            {consulta.isError &&
              (noExiste ? (
                <div className="text-tinta">
                  <EmptyState
                    icon={SearchX}
                    title="No encontramos esa rifa"
                    description="Revisa el enlace o elige la rifa de la lista."
                  />
                </div>
              ) : (
                <ErrorState onRetry={consulta.refetch} />
              ))}
            {consulta.data && (
              <ResultadoBoleto key={`${rifaId}-${numero}`} dato={consulta.data} />
            )}
          </div>
        </div>
      </section>
      <section className="tono-ambar seccion">
        <Titulo etiqueta="Qué significa" icon={Ticket} titulo="Lee el sello" resalte="de tu boleto" />
        <ul className="revelar mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {LEYENDA.map((id) => {
            const { texto, detalle, icono: Icono, acento } = ESTADOS_BOLETO[id];
            return (
              <li
                key={id}
                className={`brillo relative flex flex-col items-center overflow-hidden rounded-3xl bg-(--acento) p-4 text-(--sobre-acento) shadow-lg shadow-tinta/10 transition duration-300 hover:-translate-y-1 hover:-rotate-1 ${acento}`}
              >
                <Icono className="size-9" aria-hidden="true" />
                <strong className="mt-2 block font-titulo text-xl font-extrabold">{texto}</strong>
                <span className="mt-1 block text-sm font-medium">{detalle}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-5 flex items-center justify-center gap-2 text-center text-sm font-semibold text-tinta/80">
          <Lock className="size-4 shrink-0" aria-hidden="true" /> La consulta nunca muestra de quién es el
          boleto.
        </p>
      </section>
      <Llamado
        titulo="¿El estado no es"
        resalte="el que esperabas?"
        texto="Escríbenos con el número de tu pago y lo revisamos."
        acciones={[
          { texto: 'Contactar al equipo', to: '/contacto', icon: MessageCircle },
          { texto: 'Ver las garantías', to: '/garantias', icon: ShieldCheck },
        ]}
      />
    </>
  );
}

function Espera() {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <span className="relative flex size-32 items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-ambar/70">
        <QrCode className="size-20 text-white/85" strokeWidth={1.3} aria-hidden="true" />
        <span className="absolute inset-0 animate-barrido border-l-4 border-ambar" aria-hidden="true" />
      </span>
      <p className="max-w-xs text-white/85">Elige la rifa, escribe el número y mira su estado real.</p>
    </div>
  );
}

function Formulario({ rifaId, numero, nombre, cargando, onVerificar }) {
  const [rifa, setRifa] = useState(rifaId || '');
  const [num, setNum] = useState(numero || '');
  const { data: catalogo } = useQuery({
    queryKey: ['catalogo', 'todas'],
    queryFn: () => getCatalogoRifas({ page: 1, limit: 100 }),
  });
  const { data: resumen } = useQuery({ queryKey: ['resumen-publico'], queryFn: getResumenPublico });

  const opciones = [
    ...(catalogo?.items ?? []).map((r) => ({ value: r.rifaId, label: r.nombre })),
    ...(resumen?.ultimosSorteos ?? []).map((s) => ({
      value: s.rifaId,
      label: `${s.nombreRifa.replace(/ \(Finalizada\)$/, '')} (sorteada)`,
    })),
  ];
  if (nombre && !opciones.some((o) => o.value === rifaId)) {
    opciones.push({ value: rifaId, label: nombre });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onVerificar(rifa, num);
      }}
      className="flex flex-col justify-center gap-4 p-5 sm:p-7"
    >
      <Select
        id="verificar-rifa"
        label="Rifa"
        required
        placeholder="Elige una rifa"
        value={rifa}
        onValueChange={setRifa}
        options={opciones}
      />
      <Input
        id="verificar-numero"
        label="Número del boleto"
        icon={Ticket}
        type="number"
        inputMode="numeric"
        min={1}
        max={999_999}
        placeholder="Por ejemplo, 18"
        required
        value={num}
        onChange={(e) => setNum(e.target.value)}
      />
      <Button type="submit" size="lg" loading={cargando}>
        <ScanSearch /> Verificar
      </Button>
    </form>
  );
}
