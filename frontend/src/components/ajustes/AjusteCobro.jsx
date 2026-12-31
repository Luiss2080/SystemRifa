import { useState } from 'react';
import { Hash, ImageUp, Landmark, QrCode, Trash2, UserRound, Wallet } from 'lucide-react';
import { comprimirImagen } from '../../utils/comprimirImagen.js';
import { CuentaCobro, QrCobro } from '../rifas/CuentaCobro.jsx';
import { Button } from '../ui/Button.jsx';
import { Input, Textarea } from '../ui/Input.jsx';
import { useToast } from '../ui/Toast.jsx';
import { MarcoAjuste } from './MarcoAjuste.jsx';
import { useFormularioAjuste } from './useFormularioAjuste.js';

const VACIO = { qr: '', banco: '', titular: '', cuenta: '', instrucciones: '' };
const CAMPOS = [
  ['banco', 'Banco', Landmark, 80, 'Nombre del banco'],
  ['titular', 'Titular', UserRound, 120, 'A nombre de quién está la cuenta'],
  ['cuenta', 'Número de cuenta', Hash, 40, 'Solo números, espacios o guiones'],
];

/** QR y cuenta que ve quien reservó números, al momento de pagar. */
export function AjusteCobro({ guardado }) {
  const formulario = useFormularioAjuste('cobro', VACIO, guardado);
  const { valor, errores, cambiar } = formulario;
  const completa = valor.banco && valor.titular && valor.cuenta;

  return (
    <MarcoAjuste
      formulario={formulario}
      icon={Wallet}
      title="Datos de cobro"
      subtitle="Solo los ve quien inició sesión y reservó números"
      accent="verde"
      vistaPrevia={
        valor.qr || completa ? (
          <div className="acento-verde space-y-3">
            {valor.qr && <QrCobro qr={valor.qr} />}
            {completa && <CuentaCobro {...valor} />}
            {valor.instrucciones && (
              <p className="rounded-xl border border-dashed border-(--acento)/60 px-3 py-2 text-xs whitespace-pre-line">
                {valor.instrucciones}
              </p>
            )}
          </div>
        ) : (
          <p className="tono-petroleo m-auto flex w-full flex-1 flex-col items-center justify-center gap-3 rounded-2xl p-6 text-center text-sm text-balance text-tinta/80">
            <QrCode className="size-24 animate-flotar text-petroleo" strokeWidth={1.2} aria-hidden="true" />
            Sin datos cargados, quien reserva pide la información por WhatsApp, como hasta ahora.
          </p>
        )
      }
    >
      <SubirQr qr={valor.qr} error={errores.qr} onChange={(qr) => cambiar('qr', qr)} />
      <div className="grid gap-3.5 sm:grid-cols-2">
        {CAMPOS.map(([campo, label, icon, maxLength, placeholder], i) => (
          <div key={campo} className={i === 2 ? 'sm:col-span-2' : ''}>
            <Input
              name={campo}
              label={label}
              icon={icon}
              maxLength={maxLength}
              placeholder={placeholder}
              autoComplete="off"
              value={valor[campo]}
              onChange={(e) => cambiar(campo, e.target.value)}
              error={errores[campo]}
            />
          </div>
        ))}
      </div>
      <Textarea
        name="instrucciones"
        label="Instrucciones (opcional)"
        rows={3}
        maxLength={500}
        placeholder="Por ejemplo, qué escribir en la glosa del pago."
        value={valor.instrucciones}
        onChange={(e) => cambiar('instrucciones', e.target.value)}
        error={errores.instrucciones}
      />
    </MarcoAjuste>
  );
}

function SubirQr({ qr, error, onChange }) {
  const toast = useToast();
  const [cargando, setCargando] = useState(false);

  async function subir(archivo) {
    if (!archivo) return;
    setCargando(true);
    try {
      onChange(await comprimirImagen(archivo));
    } catch (err) {
      toast.error('No se cargó la imagen', err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            subir(e.dataTransfer.files[0]);
          }}
          className="group flex min-h-24 flex-1 cursor-pointer items-center gap-3.5 rounded-2xl border-2 border-dashed border-(--acento)/50 bg-(--acento)/8 p-3.5 transition hover:border-(--acento) hover:bg-(--acento)/15 has-focus-visible:ring-4 has-focus-visible:ring-(--acento)/25"
        >
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => {
              subir(e.target.files[0]);
              e.target.value = '';
            }}
          />
          <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white text-(--acento-texto) shadow-sm transition group-hover:scale-105">
            {qr ? (
              <img src={qr} alt="QR cargado" className="size-full object-contain p-1" />
            ) : (
              <QrCode className="size-8" aria-hidden="true" />
            )}
          </span>
          <span className="min-w-0 text-sm">
            <strong className="flex items-center gap-1.5">
              <ImageUp className="size-4 text-(--acento-texto)" aria-hidden="true" />
              {cargando ? 'Cargando…' : qr ? 'Cambiar el QR' : 'Subir la imagen del QR'}
            </strong>
            <span className="text-xs text-tinta/70">Arrástrala aquí o elígela. PNG, JPG o WebP.</span>
          </span>
        </label>
        {qr && (
          <Button variant="secondary" size="sm" onClick={() => onChange('')}>
            <Trash2 /> Quitar
          </Button>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs font-semibold text-rose-700">{error}</p>}
    </div>
  );
}
