import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Maximize, Minimize, Volume2, VolumeX } from 'lucide-react';
import { BrandLogo } from '../../ui/BrandLogo.jsx';

const BOTON =
  'flex size-11 items-center justify-center rounded-full border border-white/30 bg-white/10 transition duration-300 hover:-translate-y-0.5 hover:bg-ambar hover:text-tinta';

/** Logo, sonido, pantalla completa y salida de la sala. */
export function BarraSala({ rifaId, sonido, bloqueada }) {
  const [completa, setCompleta] = useState(false);

  useEffect(() => {
    const alCambiar = () => setCompleta(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', alCambiar);
    return () => {
      document.removeEventListener('fullscreenchange', alCambiar);
      if (document.fullscreenElement) document.exitFullscreen();
    };
  }, []);

  const alternarPantalla = () =>
    completa ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  const IconoSonido = sonido.activo ? Volume2 : VolumeX;
  const IconoPantalla = completa ? Minimize : Maximize;
  const textoSonido = sonido.activo ? 'Quitar el sonido' : 'Activar el sonido';
  const textoPantalla = completa ? 'Salir de pantalla completa' : 'Ver a pantalla completa';

  return (
    <header className="flex items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-4">
      <BrandLogo dark size="lg" />
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={sonido.alternar}
          title={textoSonido}
          aria-label={textoSonido}
          className={BOTON}
        >
          <IconoSonido className="size-5" />
        </button>
        {document.fullscreenEnabled && (
          <button
            type="button"
            onClick={alternarPantalla}
            title={textoPantalla}
            aria-label={textoPantalla}
            className={BOTON}
          >
            <IconoPantalla className="size-5" />
          </button>
        )}
        {!bloqueada && (
          <Link
            to={`/organizador/rifas/${rifaId}`}
            title="Volver a la gestión"
            aria-label="Volver a la gestión"
            className={BOTON}
          >
            <LogOut className="size-5" />
          </Link>
        )}
      </div>
    </header>
  );
}
