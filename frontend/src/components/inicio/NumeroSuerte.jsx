import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Cake, Flame, Laugh, Leaf, RotateCcw, Sparkles, WandSparkles } from 'lucide-react';
import { getTicketsRifa } from '../../features/rifas/publicApi.js';
import { azar } from '../../utils/azar.js';
import { formatearBs } from '../../utils/format.js';
import { buscarNumero, numeroDeFecha } from '../../utils/suerte.js';
import { preseleccionar } from '../rifas/useSeleccion.js';
import { Bolillo } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';
import { Confeti } from '../ui/Confeti.jsx';
import { Fichas } from '../ui/Fichas.jsx';
import { Input } from '../ui/Input.jsx';
import { useToast } from '../ui/Toast.jsx';

const alguno = (lista) => lista[azar(lista.length)];

/** Cada ánimo busca en un tercio distinto del tablero. */
const ANIMOS = [
  { id: 'tranquilo', texto: 'Con calma', icono: Leaf, detalle: 'Números bajos', acento: 'acento-verde' },
  { id: 'alegre', texto: 'Con alegría', icono: Laugh, detalle: 'Del medio', acento: 'acento-ambar' },
  { id: 'valiente', texto: 'Con todo', icono: Flame, detalle: 'Números altos', acento: 'acento-petroleo' },
];

const leerTickets = async (id) => (await getTicketsRifa(id)).items;

/** Juego que propone un número y lo busca libre, de verdad, en las rifas abiertas. */
export function NumeroSuerte({ rifas }) {
  const [modo, setModo] = useState('fecha');
  const [fecha, setFecha] = useState('');
  const navigate = useNavigate();
  const toast = useToast();
  const busqueda = useMutation({
    mutationFn: (elegir) => buscarNumero(rifas, elegir, leerTickets),
    onSuccess: (hallado) => {
      if (!hallado) toast.info('Sin números libres', 'Las rifas abiertas ya están completas.');
    },
    onError: () => toast.error('No pudimos buscar', 'Revisa tu conexión y prueba otra vez.'),
  });
  const hallado = busqueda.data;

  const porAnimo = (zona) =>
    busqueda.mutate((total, libres) => {
      const enZona = libres.filter((n) => Math.floor(((n - 1) * ANIMOS.length) / total) === zona);
      return enZona.length ? alguno(enZona) : (alguno(libres) ?? 1);
    });

  function jugar() {
    preseleccionar(hallado.rifa.rifaId, [hallado.numero]);
    navigate(`/rifas/${hallado.rifa.rifaId}`);
  }

  return (
    <article className="revelar entra-izquierda relative flex flex-col overflow-hidden rounded-3xl bg-white p-5 shadow-xl shadow-tinta/15 sm:p-7">
      <WandSparkles
        className="absolute -right-6 -bottom-8 size-44 rotate-12 text-petroleo/8"
        aria-hidden="true"
      />
      <h3 className="flex items-center gap-3 font-titulo text-2xl font-extrabold">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-petroleo text-white">
          <Sparkles className="size-6" aria-hidden="true" />
        </span>
        Tu número de la suerte
      </h3>

      <div aria-live="polite" className="relative mt-4 flex flex-1 flex-col justify-center">
        {hallado ? (
          <div className="flex animate-abrir flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
            <Bolillo numero={hallado.numero} color="ambar" className="size-32 animate-saltar text-5xl" />
            <div className="flex-1">
              <p className="text-sm text-tinta/75">
                {hallado.numero === hallado.pedido
                  ? 'Está libre ahora mismo en'
                  : `El ${hallado.pedido} ya tiene dueño. El más cercano libre está en`}
              </p>
              <p className="font-titulo text-lg leading-tight font-extrabold">{hallado.rifa.nombre}</p>
              <p className="text-sm font-semibold text-petroleo">
                {hallado.rifa.premios?.[0]?.nombre} · {formatearBs(hallado.rifa.precioTicket)}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 max-sm:justify-center">
                <Button onClick={jugar}>
                  Jugar con el {hallado.numero} <ArrowRight />
                </Button>
                <Button variant="secondary" onClick={busqueda.reset}>
                  <RotateCcw /> Otra vez
                </Button>
              </div>
            </div>
            <Confeti key={`${hallado.rifa.rifaId}-${hallado.numero}`} className="-m-7" />
          </div>
        ) : (
          <div className="space-y-4">
            <Fichas
              etiqueta="Cómo elegirlo"
              fichas={[
                { id: 'fecha', texto: 'Por mi cumpleaños', icon: Cake },
                { id: 'animo', texto: 'Por mi ánimo', icon: Laugh },
              ]}
              activa={modo}
              onChange={setModo}
            />
            {modo === 'fecha' ? (
              <form
                className="flex animate-aparecer flex-wrap items-end gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  busqueda.mutate((total) => numeroDeFecha(fecha, total));
                }}
              >
                <div className="min-w-48 flex-1">
                  <Input
                    id="suerte-fecha"
                    type="date"
                    icon={Cake}
                    label="Fecha de nacimiento"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    min="1900-01-01"
                    max={new Date().toISOString().slice(0, 10)}
                    required
                  />
                </div>
                <Button type="submit" size="lg" loading={busqueda.isPending}>
                  <WandSparkles /> Buscar mi número
                </Button>
                <p className="w-full text-xs text-tinta/65">
                  La fecha solo se usa aquí para el cálculo. No se guarda ni se envía.
                </p>
              </form>
            ) : (
              <div className="grid animate-aparecer grid-cols-3 gap-2.5">
                {ANIMOS.map(({ id, texto, icono: Icono, detalle, acento }, zona) => (
                  <button
                    key={id}
                    type="button"
                    disabled={busqueda.isPending}
                    onClick={() => porAnimo(zona)}
                    className={`group rounded-2xl bg-(--acento) p-3 text-center text-(--sobre-acento) shadow-md transition hover:-translate-y-1 hover:shadow-xl disabled:opacity-60 ${acento}`}
                  >
                    <Icono
                      className="mx-auto size-9 transition duration-300 group-hover:scale-125 group-hover:-rotate-12"
                      aria-hidden="true"
                    />
                    <strong className="mt-1.5 block text-sm font-extrabold">{texto}</strong>
                    <span className="text-[11px] font-semibold">{detalle}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
