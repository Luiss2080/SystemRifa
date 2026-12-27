import { Banknote, Hash, Ticket } from 'lucide-react';
import { formatearBs } from '../../utils/format.js';
import { Input, Textarea } from '../ui/Input.jsx';
import { sumarDias, TOPE_NUMEROS } from './formulario.js';

const DURACIONES = [7, 14, 30];

function Atajos({ etiqueta, valores, actual, texto, onElegir }) {
  return (
    <div role="group" aria-label={etiqueta} className="flex flex-wrap gap-1.5">
      {valores.map((valor) => (
        <button
          key={valor}
          type="button"
          aria-pressed={actual === valor}
          onClick={() => onElegir(valor)}
          className="rounded-full border border-tinta/15 bg-white px-3 py-1 text-xs font-bold transition hover:-translate-y-0.5 hover:border-(--acento) aria-pressed:border-(--acento) aria-pressed:bg-(--acento) aria-pressed:text-(--sobre-acento)"
        >
          {texto(valor)}
        </button>
      ))}
    </div>
  );
}

/** Los grupos de campos reciben `form`, `errores` y `cambiar(campo, valor)`. */
export function CamposCampana({ form, errores = {}, cambiar }) {
  return (
    <>
      <Input
        id="rifa-nombre"
        label="Nombre de la rifa"
        icon={Ticket}
        required
        maxLength={120}
        placeholder="Ej. Rifa por el albergue del barrio"
        value={form.nombre}
        error={errores.nombre}
        onChange={(e) => cambiar('nombre', e.target.value)}
      />
      <Textarea
        id="rifa-descripcion"
        label="Descripción"
        rows={3}
        maxLength={5000}
        placeholder="Para qué es la rifa y cómo se entregan los premios"
        value={form.descripcion}
        onChange={(e) => cambiar('descripcion', e.target.value)}
      />
    </>
  );
}

export function CamposNumeros({ form, errores = {}, cambiar }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        <Input
          id="rifa-precio"
          label="Precio por número (Bs)"
          type="number"
          icon={Banknote}
          step="0.01"
          min="0.50"
          required
          value={form.precioTicket}
          error={errores.precioTicket}
          onChange={(e) => cambiar('precioTicket', e.target.value)}
        />
        <Atajos
          etiqueta="Precios frecuentes"
          valores={[5, 10, 20, 50]}
          actual={Number(form.precioTicket)}
          texto={(v) => formatearBs(v).replace('.00', '')}
          onElegir={(v) => cambiar('precioTicket', String(v))}
        />
      </div>
      <div className="space-y-2">
        <Input
          id="rifa-cantidad"
          label="Cantidad de números"
          type="number"
          icon={Hash}
          min="1"
          max={TOPE_NUMEROS}
          required
          value={form.cantidadTickets}
          error={errores.cantidadTickets}
          onChange={(e) => cambiar('cantidadTickets', e.target.value)}
        />
        <Atajos
          etiqueta="Cantidades frecuentes"
          valores={[50, 100, 200, 500]}
          actual={Number(form.cantidadTickets)}
          texto={(v) => v}
          onElegir={(v) => cambiar('cantidadTickets', String(v))}
        />
      </div>
    </div>
  );
}

export function CamposFechas({ form, errores = {}, cambiar }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input
        id="rifa-inicio"
        label="Inicio de la venta"
        type="datetime-local"
        required
        value={form.fechaInicio}
        error={errores.fechaInicio}
        onChange={(e) => cambiar('fechaInicio', e.target.value)}
      />
      <div className="space-y-2">
        <Input
          id="rifa-fin"
          label="Cierre y sorteo"
          type="datetime-local"
          required
          min={form.fechaInicio}
          value={form.fechaFin}
          error={errores.fechaFin}
          onChange={(e) => cambiar('fechaFin', e.target.value)}
        />
        <Atajos
          etiqueta="Duraciones frecuentes"
          valores={DURACIONES}
          actual={DURACIONES.find((d) => sumarDias(form.fechaInicio, d) === form.fechaFin)}
          texto={(d) => `${d} días`}
          onElegir={(d) => cambiar('fechaFin', sumarDias(form.fechaInicio, d))}
        />
      </div>
    </div>
  );
}
