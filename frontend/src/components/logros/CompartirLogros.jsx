import { useEffect, useRef } from 'react';
import { Download, Share2 } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { useToast } from '../ui/Toast.jsx';
import { dibujarTarjeta } from './dibujarTarjeta.js';

const ARCHIVO = 'mi-nivel-solidario.png';

/** Ventana con la tarjeta lista para descargar o enviar. */
export function CompartirLogros({ alias, actividad, resumen, onClose }) {
  const lienzo = useRef(null);
  const toast = useToast();
  const { nivel, conseguidos, total } = resumen;

  useEffect(() => {
    dibujarTarjeta(lienzo.current, {
      alias,
      nivel: nivel.nombre,
      conseguidos,
      total,
      cifras: [
        { valor: actividad.numeros, texto: actividad.numeros === 1 ? 'número' : 'números' },
        { valor: actividad.rifas, texto: actividad.rifas === 1 ? 'rifa' : 'rifas' },
        { valor: actividad.causas, texto: actividad.causas === 1 ? 'causa' : 'causas' },
      ],
    });
  }, [alias, nivel, conseguidos, total, actividad]);

  const imagen = () => new Promise((listo) => lienzo.current.toBlob(listo, 'image/png'));

  async function descargar() {
    const url = URL.createObjectURL(await imagen());
    Object.assign(document.createElement('a'), { href: url, download: ARCHIVO }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success('Tarjeta descargada', 'Ya puedes publicarla donde quieras.');
  }

  async function compartir() {
    const archivo = new File([await imagen()], ARCHIVO, { type: 'image/png' });
    if (!navigator.canShare?.({ files: [archivo] })) {
      await descargar();
      return;
    }
    try {
      await navigator.share({ files: [archivo], title: 'Mi nivel solidario' });
    } catch {
      // La persona cerró el menú de compartir.
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={Share2}
      tone="amber"
      badge="Solo muestra tu alias"
      title="Comparte tu nivel solidario"
      maxWidth="max-w-md"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={descargar}>
            <Download /> Descargar
          </Button>
          {navigator.share && (
            <Button size="sm" onClick={compartir}>
              <Share2 /> Compartir
            </Button>
          )}
        </>
      }
    >
      <canvas
        ref={lienzo}
        role="img"
        aria-label={`Tarjeta de @${alias}: nivel ${nivel.nombre}, ${conseguidos} de ${total} insignias`}
        className="aspect-square w-full animate-brotar rounded-2xl shadow-xl shadow-tinta/20"
      />
    </Modal>
  );
}
