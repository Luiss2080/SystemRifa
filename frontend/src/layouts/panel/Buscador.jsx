import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, Search } from 'lucide-react';
import { colorPanel } from '../../components/panel/colores.js';
import { Modal } from '../../components/ui/Modal.jsx';
import { sinTildes } from '../../utils/format.js';

/** Buscador de módulos: se abre con el botón o con Ctrl + K. */
export function Buscador({ secciones }) {
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    const alTeclear = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAbierto(true);
      }
    };
    document.addEventListener('keydown', alTeclear);
    return () => document.removeEventListener('keydown', alTeclear);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="hidden items-center gap-2 rounded-full border border-tinta/15 bg-nube px-3.5 py-2 text-xs text-tinta/65 transition hover:border-petroleo/50 hover:bg-white lg:flex xl:w-52"
      >
        <Search className="size-3.5 text-petroleo" aria-hidden="true" />
        <span className="flex-1 text-left max-xl:sr-only">Buscar módulo…</span>
        <kbd className="rounded-md border border-tinta/15 bg-white px-1.5 py-0.5 text-[10px] font-bold">
          Ctrl K
        </kbd>
      </button>
      <Modal
        open={abierto}
        onClose={() => setAbierto(false)}
        title="¿A dónde quieres ir?"
        description="Escribe el nombre de un módulo o lo que necesitas hacer."
        icon={Search}
        maxWidth="max-w-xl"
      >
        <Lista secciones={secciones} onElegir={() => setAbierto(false)} />
      </Modal>
    </>
  );
}

function Lista({ secciones, onElegir }) {
  const [texto, setTexto] = useState('');
  const navigate = useNavigate();
  const busqueda = sinTildes(texto);
  const modulos = secciones
    .flatMap(({ titulo, color, modulos: lista }) =>
      lista.map((m) => ({ ...m, seccion: titulo, color }))
    )
    .filter((m) => sinTildes(`${m.texto} ${m.detalle} ${m.seccion}`).includes(busqueda));

  function ir(to) {
    onElegir();
    navigate(to);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (modulos[0]) ir(modulos[0].to);
      }}
    >
      <input
        autoFocus
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Pagos, solicitudes, mis tickets…"
        aria-label="Buscar módulo"
        className="h-12 w-full rounded-2xl border border-tinta/15 px-4 text-sm focus:border-petroleo focus:ring-4 focus:ring-petroleo/15 focus:outline-none"
      />
      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {modulos.map(({ to, texto: nombre, detalle, icono: Icono, color }) => (
          <li key={to}>
            <button
              type="button"
              onClick={() => ir(to)}
              className="group flex w-full items-center gap-2.5 rounded-xl border border-tinta/10 p-2 text-left transition hover:-translate-y-0.5 hover:border-petroleo/50 hover:shadow-md"
            >
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${colorPanel(color).icono}`}
              >
                <Icono className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{nombre}</span>
                <span className="block truncate text-xs text-tinta/65">{detalle}</span>
              </span>
              <CornerDownLeft
                className="size-3.5 text-tinta/40 opacity-0 transition group-hover:opacity-100"
                aria-hidden="true"
              />
            </button>
          </li>
        ))}
      </ul>
      {modulos.length === 0 && (
        <p className="py-6 text-center text-sm text-tinta/65">Ningún módulo coincide.</p>
      )}
    </form>
  );
}
