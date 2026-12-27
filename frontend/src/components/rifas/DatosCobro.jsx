import { useAjustes, useCobro } from '../../hooks/useAjustes.js';
import { aCentavos, deCentavos, formatearBs } from '../../utils/format.js';
import { LogoWhatsApp } from '../asistente/LogoWhatsApp.jsx';
import { Button } from '../ui/Button.jsx';
import { Copiar } from '../ui/Copiar.jsx';
import { CuentaCobro, QrCobro } from './CuentaCobro.jsx';

/**
 * Cómo pagar según el método elegido. Si administración cargó el QR o la cuenta, se muestran aquí;
 * si no, se piden por WhatsApp.
 */
export function DatosCobro({ metodo, monto, mensaje }) {
  const { enlaceWhatsApp } = useAjustes();
  const cobro = useCobro();
  const conQr = metodo === 'TRANSFERENCIA_QR' && Boolean(cobro?.qr);
  const conCuenta = metodo === 'TRANSFERENCIA_BANCARIA' && Boolean(cobro?.cuenta);
  const directo = conQr || conCuenta;
  const copiarMonto = <Copiar valor={deCentavos(aCentavos(monto))} texto="Copiar el monto" />;

  const pasos = [
    ...(directo ? [] : ['Pide los datos de cobro por WhatsApp.']),
    `Paga exactamente ${formatearBs(monto)}.`,
    'Anota abajo la referencia y registra tu pago.',
  ];

  return (
    <>
      {conQr && <QrCobro qr={cobro.qr}>{copiarMonto}</QrCobro>}
      {conCuenta && <CuentaCobro {...cobro}>{copiarMonto}</CuentaCobro>}
      <ol className="space-y-2 text-sm">
        {pasos.map((paso, i) => (
          <li key={paso} className="flex items-start gap-2.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-verde text-xs font-extrabold">
              {i + 1}
            </span>
            {paso}
          </li>
        ))}
      </ol>
      {directo && cobro.instrucciones && (
        <p className="rounded-xl border border-dashed border-(--acento)/60 px-3 py-2 text-xs whitespace-pre-line text-tinta/80">
          {cobro.instrucciones}
        </p>
      )}
      {!directo && (
        <Button
          variant="secondary"
          size="sm"
          target="_blank"
          rel="noreferrer"
          href={enlaceWhatsApp(mensaje)}
        >
          <LogoWhatsApp /> Pedir los datos de cobro
        </Button>
      )}
    </>
  );
}
