import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HandCoins } from 'lucide-react';
import { TIPOS_NOVEDAD, tipoNovedad } from '../../datos/novedades.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { getMisRifasApi } from '../../features/panel/panelApi.js';
import { getCatalogoRifas, getCausasPublicas } from '../../features/rifas/publicApi.js';
import { formatearBs } from '../../utils/format.js';
import { Interruptor } from '../admin/Interruptor.jsx';
import { Input, Textarea } from '../ui/Input.jsx';
import { Select } from '../ui/Select.jsx';
import { CampoFoto } from './CampoFoto.jsx';
import { FotoNovedad } from './FotoNovedad.jsx';

/** Campos de la novedad con la tarjeta que se verá en la web. */
export function FormularioNovedad({ formId, inicial, onGuardar }) {
  const { esAdmin } = useAuth();
  const [form, setForm] = useState({
    tipo: inicial?.tipo ?? 'AVANCE',
    titulo: inicial?.titulo ?? '',
    contenido: inicial?.contenido ?? '',
    causaId: inicial?.causa?.causaId ?? '',
    rifaId: inicial?.rifa?.rifaId ?? '',
    montoUsado: inicial?.montoUsado ?? '',
    imagen: inicial?.imagen ?? null,
    publicada: inicial?.publicada ?? true,
  });
  const poner = (campo) => (valor) => setForm((f) => ({ ...f, [campo]: valor }));
  const cambiar = (e) => poner(e.target.name)(e.target.value);

  const causas = useQuery({ queryKey: ['causas-publicas'], queryFn: getCausasPublicas, enabled: esAdmin });
  const consultaRifas = useQuery({
    queryKey: ['rifas-para-novedad', esAdmin],
    queryFn: () => (esAdmin ? getCatalogoRifas : getMisRifasApi)({ page: 1, limit: 100 }),
  });
  const halladas = consultaRifas.data?.items ?? [];
  // La rifa ya elegida puede haber salido del catálogo.
  const falta = inicial?.rifa && !halladas.some((r) => r.rifaId === inicial.rifa.rifaId);
  const rifas = falta ? [inicial.rifa, ...halladas] : halladas;
  const causa = form.rifaId
    ? (rifas.find((r) => r.rifaId === form.rifaId)?.causa ?? (form.rifaId === inicial?.rifa?.rifaId && inicial.causa))
    : causas.data?.items.find((c) => c.causaId === form.causaId);
  const tipo = tipoNovedad(form.tipo);

  function enviar(e) {
    e.preventDefault();
    const { imagen, ...datos } = form;
    onGuardar({
      ...datos,
      titulo: form.titulo.trim(),
      contenido: form.contenido.trim(),
      montoUsado: form.montoUsado || null,
      rifaId: form.rifaId || null,
      causaId: form.causaId || null,
      ...(imagen === (inicial?.imagen ?? null) ? {} : { imagen }),
    });
  }

  return (
    <div className="grid gap-5 md:grid-cols-[1.35fr_1fr]">
      <form id={formId} onSubmit={enviar} className="space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Tipo"
            value={form.tipo}
            onValueChange={poner('tipo')}
            options={TIPOS_NOVEDAD.map(({ id, texto }) => ({ value: id, label: texto }))}
          />
          <Input
            name="montoUsado"
            label="Monto usado (Bs)"
            icon={HandCoins}
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Opcional"
            value={form.montoUsado}
            onChange={cambiar}
          />
        </div>
        <Select
          label="Rifa"
          required={!esAdmin}
          placeholder={esAdmin ? 'Ninguna en particular' : 'Elige una de tus rifas'}
          value={form.rifaId}
          onValueChange={poner('rifaId')}
          options={rifas.map((r) => ({ value: r.rifaId, label: r.nombre }))}
          helperText={
            !esAdmin && consultaRifas.isSuccess && !rifas.length
              ? 'Todavía no tienes rifas sobre las que publicar.'
              : undefined
          }
        />
        {esAdmin && !form.rifaId && (
          <Select
            label="Causa"
            placeholder="Todas (aviso general)"
            value={form.causaId}
            onValueChange={poner('causaId')}
            options={(causas.data?.items ?? []).map((c) => ({ value: c.causaId, label: c.nombre }))}
          />
        )}
        <Input
          name="titulo"
          label="Título"
          required
          minLength={5}
          maxLength={140}
          placeholder="Ej. Entregamos 40 raciones"
          value={form.titulo}
          onChange={cambiar}
        />
        <Textarea
          name="contenido"
          label="Contenido"
          required
          minLength={10}
          maxLength={5000}
          rows={5}
          placeholder="Qué se hizo, cuándo y a quién benefició."
          value={form.contenido}
          onChange={cambiar}
        />
        <CampoFoto valor={form.imagen} onChange={poner('imagen')} />
        <div className="flex items-center justify-between gap-3 rounded-xl bg-(--acento)/12 px-3.5 py-2.5 text-sm">
          <span>
            <strong className="block">{form.publicada ? 'Publicada' : 'Oculta'}</strong>
            <span className="text-xs text-tinta/70">
              {form.publicada ? 'Se verá en la web al guardar.' : 'Solo se verá en el panel.'}
            </span>
          </span>
          <Interruptor activo={form.publicada} onChange={poner('publicada')} etiqueta="Publicar en la web" />
        </div>
      </form>

      <div className={`flex flex-col ${tipo.acento}`}>
        <p className="mb-1.5 text-[13px] font-bold text-tinta/85">Así se verá</p>
        <article className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-b-4 border-tinta/10 border-b-(--acento) shadow-lg shadow-tinta/10">
          <FotoNovedad novedad={form} src={form.imagen} className="min-h-52 flex-1" />
          <div className="p-4">
            <span className="rounded-full bg-(--acento) px-2.5 py-0.5 text-xs font-bold text-(--sobre-acento)">
              {tipo.texto}
            </span>
            <h4 className="mt-2 font-titulo leading-tight font-extrabold wrap-anywhere">
              {form.titulo || 'Título de la novedad'}
            </h4>
            <p className="mt-1 line-clamp-5 text-xs whitespace-pre-line text-tinta/75 wrap-anywhere">
              {form.contenido || 'Aquí se leerá el contenido.'}
            </p>
            <p className="mt-2.5 flex flex-wrap gap-x-3 text-xs font-bold text-(--acento-texto)">
              {Number(form.montoUsado) > 0 && <span>{formatearBs(form.montoUsado)}</span>}
              {causa && <span>{causa.nombre}</span>}
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
