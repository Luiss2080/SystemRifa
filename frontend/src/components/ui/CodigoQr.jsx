import { useMemo } from 'react';
import QRCode from 'qrcode';

const MARGEN = 2;

/** Código QR en SVG: nítido a cualquier tamaño y al imprimir. */
export function CodigoQr({ valor, className = 'size-32' }) {
  const { lado, trazo } = useMemo(() => {
    const { modules } = QRCode.create(valor, { errorCorrectionLevel: 'M' });
    let d = '';
    for (let y = 0; y < modules.size; y += 1) {
      for (let x = 0; x < modules.size; x += 1) {
        if (modules.get(y, x)) d += `M${x + MARGEN} ${y + MARGEN}h1v1h-1z`;
      }
    }
    return { lado: modules.size + MARGEN * 2, trazo: d };
  }, [valor]);

  return (
    <svg
      viewBox={`0 0 ${lado} ${lado}`}
      role="img"
      aria-label="Código QR"
      shapeRendering="crispEdges"
      className={`rounded-xl bg-white text-tinta ${className}`}
    >
      <path d={trazo} fill="currentColor" />
    </svg>
  );
}
