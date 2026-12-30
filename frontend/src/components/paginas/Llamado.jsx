import { Boli } from '../asistente/Boli.jsx';
import { Button } from '../ui/Button.jsx';

/** Cierre de página sobre ámbar, para separarse del pie oscuro: Boli invita a seguir. `acciones` es `[{ texto, to, href, icon }]`. */
export function Llamado({ titulo, resalte, texto, acciones }) {
  return (
    <section className="acento-petroleo seccion relative isolate overflow-hidden bg-linear-115 from-ambar via-[#fbbf24] to-ambar">
      <span aria-hidden="true" className="absolute -top-24 -left-16 -z-10 size-72 animate-deriva rounded-full border-[2.5rem] border-white/25" />
      <span aria-hidden="true" className="absolute -right-20 -bottom-28 -z-10 size-80 animate-deriva rounded-full border-[3rem] border-verde/30 [animation-delay:-6s]" />
      <div className="revelar flex flex-col items-center gap-5 text-center lg:flex-row">
        <Boli className="size-32 shrink-0 animate-flotar drop-shadow-2xl" saluda />
        <div className="flex-1">
          <h2 className="font-titulo text-3xl leading-tight font-extrabold tracking-tight text-balance uppercase sm:text-4xl">
            {titulo} <span className="text-petroleo-oscuro">{resalte}</span>
          </h2>
          <p className="mt-2 font-medium text-tinta/85 sm:text-lg">{texto}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {acciones.map(({ texto: nombre, icon: Icono, ...destino }, i) => (
            <Button key={nombre} size="lg" variant={i ? 'claro' : 'primary'} {...destino}>
              {Icono && <Icono />} {nombre}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}
