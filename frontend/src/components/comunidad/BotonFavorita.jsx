import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useFavoritas } from '../../hooks/useFavoritas.js';

const FORMAS = {
  icono: 'size-9 justify-center bg-white text-rose-600 shadow-md shadow-tinta/15 hover:scale-110',
  vidrio:
    'h-9 border border-white/30 bg-white/10 px-4 text-xs text-white backdrop-blur-sm hover:bg-white/20',
};

/** Corazón para guardar una rifa. Sin sesión lleva a ingresar y después vuelve a la misma página. */
export function BotonFavorita({ rifa, forma = 'icono' }) {
  const { autenticado } = useAuth();
  const { esFavorita, alternar, ocupado } = useFavoritas();
  const [pulsado, setPulsado] = useState(false);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const guardada = esFavorita(rifa.rifaId);
  const texto = guardada ? 'Quitar de favoritas' : 'Guardar en favoritas';

  function pulsar() {
    if (!autenticado) {
      navigate('/login', { state: { from: `${pathname}${search}` } });
      return;
    }
    setPulsado(true);
    alternar(rifa);
  }

  return (
    <button
      type="button"
      onClick={pulsar}
      disabled={ocupado}
      aria-pressed={guardada}
      aria-label={`${texto}: ${rifa.nombre}`}
      title={texto}
      className={`relative flex shrink-0 items-center gap-2 rounded-full font-bold transition duration-300 active:scale-90 ${FORMAS[forma]}`}
    >
      {guardada && pulsado && (
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-onda rounded-full bg-rose-500/50 [animation-iteration-count:1]"
        />
      )}
      <Heart
        key={guardada}
        aria-hidden="true"
        className={`relative size-4.5 ${pulsado ? 'animate-saltar' : ''} ${guardada ? 'fill-rose-500 text-rose-500' : ''}`}
      />
      {forma === 'vidrio' && (guardada ? 'Guardada' : 'Guardar')}
    </button>
  );
}
