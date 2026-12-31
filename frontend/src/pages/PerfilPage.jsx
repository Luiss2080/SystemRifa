import { AtSign, LifeBuoy, ListChecks, Mail, Phone, UserRound } from 'lucide-react';
import { CambiarClave } from '../components/cuenta/CambiarClave.jsx';
import { DatosPersonales } from '../components/cuenta/DatosPersonales.jsx';
import { Chispas, Franja } from '../components/ui/Adornos.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { Datos } from '../components/panel/Datos.jsx';
import { PanelHero } from '../components/panel/PanelKit.jsx';
import { Button } from '../components/ui/Button.jsx';
import { parteDe } from '../utils/format.js';

const ROLES = {
  ADMINISTRADOR: 'Administración',
  ORGANIZADOR: 'Organización',
  PARTICIPANTE: 'Participante',
};

const CAMPOS = ['nombres', 'apellidos', 'alias', 'email', 'telefono'];

export function PerfilPage() {
  const { usuario, roles } = useAuth();
  const nombre = `${usuario.nombres} ${usuario.apellidos}`;
  const completos = CAMPOS.filter((campo) => usuario[campo]).length;
  const datos = [
    [AtSign, 'Alias público', usuario.alias],
    [Mail, 'Correo', usuario.email],
    [Phone, 'Celular', usuario.telefono || 'Sin registrar'],
    [ListChecks, 'Datos completos', `${completos} de ${CAMPOS.length} (${Math.round(parteDe(completos, CAMPOS.length) * 100)} %)`],
  ];

  return (
    <>
      <PanelHero
        icon={UserRound}
        title="Mi perfil"
        resalte="y seguridad"
        subtitle="Tus datos de contacto y la contraseña con la que ingresas."
        actions={
          <Button to="/ayuda" variant="amber">
            <LifeBuoy /> Ayuda
          </Button>
        }
      />
      <section className="grid animate-aparecer gap-3 lg:grid-cols-[1.1fr_2fr]">
        <div className="noche relative isolate flex items-center gap-4 overflow-hidden rounded-3xl p-5 pb-7 shadow-lg shadow-tinta/20">
          <Chispas />
          <Franja className="absolute inset-x-0 bottom-0" />
          <Avatar nombre={nombre} size="lg" className="shadow-xl ring-4 ring-white/20" />
          <div className="min-w-0">
            <h2 className="font-titulo text-xl leading-tight font-extrabold tracking-tight">{nombre}</h2>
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
        </div>
        <Datos datos={datos} />
      </section>
      <div className="grid gap-3 xl:grid-cols-2">
        <DatosPersonales />
        <CambiarClave />
      </div>
    </>
  );
}
