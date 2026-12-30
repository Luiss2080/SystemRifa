import { Boli } from '../asistente/Boli.jsx';
import { Chispas } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';

/** Cierre de página: Boli invita a seguir. `acciones` es `[{ texto, to, href, icon }]`. */
export function Llamado({ titulo, resalte, texto, acciones }) {
  return (
    <section className="noche seccion relative isolate overflow-hidden">
      <Chispas />
      <div className="revelar flex flex-col items-center gap-6 text-center lg:flex-row lg:text-left">
        <Boli className="size-32 shrink-0 animate-flotar drop-shadow-2xl" saluda />
        <div className="flex-1">
          <h2 className="font-titulo text-3xl leading-tight font-extrabold tracking-tight text-balance uppercase sm:text-4xl">
            {titulo} <span className="text-ambar">{resalte}</span>
          </h2>
          <p className="mt-2 text-white/85 sm:text-lg">{texto}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {acciones.map(({ texto: nombre, icon: Icono, ...destino }, i) => (
            <Button key={nombre} size="lg" variant={i ? 'vidrio' : 'primary'} {...destino}>
              {Icono && <Icono />} {nombre}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}
