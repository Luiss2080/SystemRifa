import { useState } from 'react';
import { Download, Landmark, Maximize2, QrCode } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Copiar } from '../ui/Copiar.jsx';
import { Modal } from '../ui/Modal.jsx';

const nombreArchivo = (qr) =>
  `qr-rifas-solidarias.${/^data:image\/(\w+)/.exec(qr)?.[1].replace('jpeg', 'jpg') ?? 'png'}`;

/** Imagen del QR de cobro: se amplía al tocarla y se puede descargar. */
export function QrCobro({ qr, children }) {
  const [ampliado, setAmpliado] = useState(false);
  const descargar = (
    <Button size="sm" variant="secondary" href={qr} download={nombreArchivo(qr)}>
      <Download /> Descargar
    </Button>
  );
  return (
    <div className="flex animate-aparecer items-center gap-3 rounded-2xl bg-(--acento)/12 p-3">
      <button
        type="button"
        onClick={() => setAmpliado(true)}
        aria-label="Ampliar el QR"
        className="group relative size-28 shrink-0 overflow-hidden rounded-xl bg-white p-1.5 shadow-md"
      >
        <img src={qr} alt="QR de cobro" className="size-full object-contain" />
        <span className="absolute inset-0 flex items-center justify-center bg-tinta/55 text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 className="size-6" aria-hidden="true" />
        </span>
      </button>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <p className="text-sm font-bold">Escanéalo con la app de tu banco.</p>
        {descargar}
        {children}
      </div>
      <Modal
        open={ampliado}
        onClose={() => setAmpliado(false)}
        icon={QrCode}
        badge="Pago con QR"
        title="Escanea para pagar"
        maxWidth="max-w-md"
        footer={descargar}
      >
        <img src={qr} alt="QR de cobro ampliado" className="mx-auto max-h-[60dvh] w-full animate-abrir object-contain" />
      </Modal>
    </div>
  );
}

/** Cuenta bancaria de cobro, con el número listo para copiar. */
export function CuentaCobro({ banco, titular, cuenta, children }) {
  return (
    <div className="animate-aparecer rounded-2xl bg-(--acento)/12 p-3">
      <p className="flex items-center gap-2 text-sm font-extrabold">
        <Landmark className="size-4 shrink-0 text-(--acento-texto)" aria-hidden="true" />
        {banco}
      </p>
      <p className="mt-1 text-xs text-tinta/75">Titular: {titular}</p>
      <p className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-white py-1.5 pr-1.5 pl-3 shadow-sm">
        <strong className="min-w-0 wrap-anywhere font-titulo text-lg tabular-nums">{cuenta}</strong>
        <Copiar valor={cuenta} texto="Copiar" />
      </p>
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
}
