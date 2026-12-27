import { AtSign, Mail, Phone } from 'lucide-react';
import { CambiarClave } from '../components/cuenta/CambiarClave.jsx';
import { DatosPersonales } from '../components/cuenta/DatosPersonales.jsx';
import { Chispas, Franja } from '../components/ui/Adornos.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';

const ROLES = {
  ADMINISTRADOR: 'Administración',
  ORGANIZADOR: 'Organización',
  PARTICIPANTE: 'Participante',
};

export function PerfilPage() {
  const { usuario, roles } = useAuth();
  const nombre = `${usuario.nombres} ${usuario.apellidos}`;
  const datos = [
    [AtSign, 'Alias público', usuario.alias],
    [Mail, 'Correo', usuario.email],
    [Phone, 'Celular', usuario.telefono || 'Sin registrar'],
  ];

  return (
    <>
      <section className="noche relative isolate flex animate-aparecer flex-wrap items-center gap-x-6 gap-y-4 overflow-hidden rounded-3xl p-5 pb-7 shadow-lg shadow-tinta/20 sm:px-7">
        <Chispas />
        <Franja className="absolute inset-x-0 bottom-0" />
        <Avatar nombre={nombre} size="lg" className="shadow-xl ring-4 ring-white/20" />
        <div className="min-w-0 flex-1">
          <h1 className="font-titulo text-2xl leading-tight font-extrabold tracking-tight">{nombre}</h1>
          <p className="mt-1.5 flex flex-wrap gap-1.5">
            {roles.map((rol) => (
              <span
                key={rol}
                className="rounded-full bg-ambar px-3 py-0.5 text-xs font-extrabold text-tinta"
              >
                {ROLES[rol] || rol}
              </span>
            ))}
          </p>
        </div>
        <dl className="grid gap-2 max-xl:w-full sm:grid-cols-3">
          {datos.map(([Icono, etiqueta, valor]) => (
            <div
              key={etiqueta}
              className="min-w-0 rounded-2xl border border-white/20 bg-white/10 px-3.5 py-2.5"
            >
              <dt className="flex items-center gap-1.5 text-xs text-white/75">
                <Icono className="size-3.5 text-ambar" aria-hidden="true" /> {etiqueta}
              </dt>
              <dd className="truncate text-sm font-extrabold">{valor}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="grid gap-3 xl:grid-cols-2">
        <DatosPersonales />
        <CambiarClave />
      </div>
    </>
  );
}
