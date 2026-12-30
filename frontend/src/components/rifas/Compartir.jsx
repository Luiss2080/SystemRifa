import { useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';
import { LogoWhatsApp } from '../asistente/LogoWhatsApp.jsx';
import { Button } from '../ui/Button.jsx';
import { useToast } from '../ui/Toast.jsx';

/** Comparte la página actual: menú del teléfono, WhatsApp o enlace copiado. */
export function Compartir({ titulo, texto }) {
  const toast = useToast();
  const [copiado, setCopiado] = useState(false);
  const url = window.location.href;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      toast.info('Copia la dirección', 'Tu navegador no permite copiarla desde aquí.');
    }
  }

  return (
    <>
      {navigator.share && (
        <Button
          variant="vidrio"
          size="sm"
          onClick={() => navigator.share({ title: titulo, text: texto, url }).catch(() => {})}
        >
          <Share2 /> Compartir
        </Button>
      )}
      <Button
        variant="vidrio"
        size="sm"
        href={`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`}
        target="_blank"
        rel="noreferrer"
      >
        <LogoWhatsApp /> Enviar
      </Button>
      <Button variant="vidrio" size="sm" onClick={copiar}>
        {copiado ? <Check /> : <Link2 />} {copiado ? 'Enlace copiado' : 'Copiar enlace'}
      </Button>
    </>
  );
}
