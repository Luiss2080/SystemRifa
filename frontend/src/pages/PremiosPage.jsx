import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Coins, Crown, Gem, Gift, HeartHandshake, Search, SearchX, Ticket, Trophy } from 'lucide-react';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { InvitacionVitrina } from '../components/premios/InvitacionVitrina.jsx';
import { ModalPremio } from '../components/premios/ModalPremio.jsx';
import { TarjetaPremio } from '../components/premios/TarjetaPremio.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { Fichas } from '../components/ui/Fichas.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { Select } from '../components/ui/Select.jsx';
import { CardGridSkeleton } from '../components/ui/Skeleton.jsx';
import { Titulo } from '../components/ui/Titulo.jsx';
import { fotoCausa } from '../datos/fotos.js';
import { getCatalogoRifas } from '../features/rifas/publicApi.js';
import { aCentavos, sinTildes } from '../utils/format.js';

/** Tramos de valor en bolivianos: `desde` incluido y `hasta` sin incluir. */
const TRAMOS = [
  { id: 'todos', texto: 'Todos', icon: Gift, desde: 0, hasta: Infinity },
  { id: 'detalle', texto: 'Hasta Bs 1.000', icon: Coins, desde: 0, hasta: 1000 },
  { id: 'medio', texto: 'Bs 1.000 a 3.000', icon: Gem, desde: 1000, hasta: 3000 },
  { id: 'mayor', texto: 'Más de Bs 3.000', icon: Crown, desde: 3000, hasta: Infinity },
];

const COMPARAR = {
  valor: (a, b) => aCentavos(b.valor) - aCentavos(a.valor),
  precio: (a, b) => aCentavos(a.rifa.precioTicket) - aCentavos(b.rifa.precioTicket),
  cierre: (a, b) => new Date(a.rifa.fechaFin) - new Date(b.rifa.fechaFin),
  nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
};

const FILTROS = { texto: '', causa: '', orden: 'valor', tramo: 'todos' };

const enTramo = ({ valor }, id) => {
  const { desde, hasta } = TRAMOS.find((t) => t.id === id);
  const centavos = aCentavos(valor);
  return centavos >= desde * 100 && centavos < hasta * 100;
};

export function PremiosPage() {
  const [filtros, setFiltros] = useState(FILTROS);
  const [abierto, setAbierto] = useState(null);
  const catalogo = useQuery({
    queryKey: ['catalogo', 'todas'],
    queryFn: () => getCatalogoRifas({ page: 1, limit: 100 }),
  });
  const rifas = catalogo.data?.items ?? [];
  const premios = rifas.flatMap((rifa) => rifa.premios.map((p) => ({ ...p, rifa })));
  const causas = [...new Map(rifas.map(({ causa }) => [causa.causaId, causa.nombre]))];

  const texto = sinTildes(filtros.texto);
  const sinTramo = premios.filter(
    (p) =>
      (!filtros.causa || p.rifa.causaId === filtros.causa) &&
      sinTildes(`${p.nombre} ${p.rifa.nombre}`).includes(texto)
  );
  const visibles = sinTramo.filter((p) => enTramo(p, filtros.tramo)).sort(COMPARAR[filtros.orden]);
  const cambiar = (cambio) => setFiltros((f) => ({ ...f, ...cambio }));

  return (
    <>
      <Portada
        titulo="Mira todo lo que"
        resalte="puedes ganar"
        miga="Premios"
        icon={Trophy}
        foto={fotoCausa('hogar')}
        texto="Los premios de todas las rifas abiertas, en una sola vitrina."
      />
      <section className="tono-ambar seccion">
        <Titulo etiqueta="Vitrina" icon={Gem} titulo="Elige por" resalte="el premio" />
        <div className="revelar mt-6 space-y-4">
          <Fichas
            etiqueta="Valor del premio"
            fichas={TRAMOS.map(({ id, texto: nombre, icon }) => ({
              id,
              texto: nombre,
              icon,
              cantidad: sinTramo.filter((p) => enTramo(p, id)).length,
            }))}
            activa={filtros.tramo}
            onChange={(tramo) => cambiar({ tramo })}
          />
          <div className="grid gap-3 rounded-3xl bg-white p-4 shadow-lg shadow-tinta/10 sm:grid-cols-3">
            <Input
              id="buscar-premio"
              type="search"
              icon={Search}
              label="Buscar"
              placeholder="Smart TV, tablet, bicicleta…"
              value={filtros.texto}
              onChange={(e) => cambiar({ texto: e.target.value })}
            />
            <Select
              id="causa-premio"
              label="Causa que apoya"
              value={filtros.causa}
              onValueChange={(causa) => cambiar({ causa })}
              options={[
                { value: '', label: 'Todas las causas' },
                ...causas.map(([value, label]) => ({ value, label })),
              ]}
            />
            <Select
              id="orden-premio"
              label="Ordenar por"
              value={filtros.orden}
              onValueChange={(orden) => cambiar({ orden })}
              options={[
                { value: 'valor', label: 'Mayor valor' },
                { value: 'precio', label: 'Número más barato' },
                { value: 'cierre', label: 'Cierre más cercano' },
                { value: 'nombre', label: 'Nombre' },
              ]}
            />
          </div>
        </div>
        <div className="mt-5">
          {catalogo.isPending && <CardGridSkeleton />}
          {catalogo.isError && <ErrorState onRetry={catalogo.refetch} />}
          {catalogo.isSuccess && visibles.length === 0 && (
            <EmptyState
              icon={SearchX}
              title="Ningún premio coincide"
              description="Cambia el valor, la causa o la palabra que buscas."
              action={<Button onClick={() => setFiltros(FILTROS)}>Ver todos los premios</Button>}
            />
          )}
          {/* El de arriba ocupa el doble, como la pieza central de una vitrina. */}
          <div
            key={`${filtros.tramo}-${filtros.orden}-${filtros.causa}`}
            className="escalonado grid grid-flow-dense grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
          >
            {visibles.map((premio, i) => (
              <TarjetaPremio
                key={premio.premioId}
                premio={premio}
                turno={i}
                grande={i === 0 && visibles.length > 2}
                onAbrir={() => setAbierto(premio)}
              />
            ))}
            {visibles.length > 0 && (
              <InvitacionVitrina ocupados={visibles.length + (visibles.length > 2 ? 3 : 0)} />
            )}
          </div>
        </div>
      </section>
      <Llamado
        titulo="Cada premio"
        resalte="ayuda a alguien"
        texto="Conoce las causas que reciben lo recaudado o elige tus números."
        acciones={[
          { texto: 'Ver las rifas', to: '/explorar', icon: Ticket },
          { texto: 'Conocer las causas', to: '/causas', icon: HeartHandshake },
        ]}
      />
      {abierto && <ModalPremio premio={abierto} onClose={() => setAbierto(null)} />}
    </>
  );
}
