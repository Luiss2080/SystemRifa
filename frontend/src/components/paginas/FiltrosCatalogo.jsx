import { RotateCcw, Search, Timer } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { Select } from '../ui/Select.jsx';

const ORDENES = [
  { value: 'cierre', label: 'Cierran antes' },
  { value: 'precio', label: 'Menor precio' },
  { value: 'libres', label: 'Más números libres' },
  { value: 'premio', label: 'Premio de mayor valor' },
];

/** Búsqueda, causa, orden y cierre próximo del catálogo. `filtros` y `cambiar` llegan de la página. */
export function FiltrosCatalogo({ filtros, cambiar, causas, activos, onLimpiar }) {
  const { busqueda, causa, orden, urgente } = filtros;
  return (
    <div className="revelar grid items-end gap-3 rounded-3xl border border-tinta/10 bg-white p-4 shadow-xl shadow-tinta/10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1.2fr_1.1fr_auto_auto]">
      <Input
        id="buscar-rifa"
        type="search"
        label="Buscar"
        icon={Search}
        placeholder="Premio, rifa o causa"
        value={busqueda}
        onChange={(e) => cambiar({ busqueda: e.target.value })}
      />
      <Select
        id="causa-rifa"
        label="Causa"
        placeholder="Todas las causas"
        value={causa}
        onValueChange={(valor) => cambiar({ causa: String(valor) })}
        options={causas.map(({ causaId, nombre }) => ({ value: causaId, label: nombre }))}
      />
      <Select
        id="orden-rifa"
        label="Ordenar por"
        value={orden}
        onValueChange={(valor) => cambiar({ orden: valor })}
        options={ORDENES}
      />
      <Button
        variant={urgente ? 'primary' : 'secondary'}
        aria-pressed={urgente}
        onClick={() => cambiar({ urgente: !urgente })}
        className="h-11"
      >
        <Timer /> En 48 horas
      </Button>
      <Button variant="ghost" onClick={onLimpiar} disabled={!activos} className="h-11">
        <RotateCcw /> Limpiar
      </Button>
    </div>
  );
}
