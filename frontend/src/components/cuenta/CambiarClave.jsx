import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Check, KeyRound, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { cambiarMiPasswordRequest } from '../../features/auth/authApi.js';
import { extraerErrorApi } from '../../utils/apiError.js';
import { PanelCard } from '../panel/Hero.jsx';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { useToast } from '../ui/Toast.jsx';

const VACIA = { actual: '', nueva: '', repetida: '' };

const REGLAS = [
  ['8 caracteres', ({ nueva }) => nueva.length >= 8],
  ['Una letra', ({ nueva }) => /[A-Za-z]/.test(nueva)],
  ['Un número', ({ nueva }) => /\d/.test(nueva)],
  ['Coinciden', ({ nueva, repetida }) => nueva !== '' && nueva === repetida],
];

/** Formulario para cambiar la contraseña. `/perfil#seguridad` lleva hasta aquí. */
export function CambiarClave() {
  const { hash } = useLocation();
  const ref = useRef(null);
  const toast = useToast();
  const { logout } = useAuth();
  const [claves, setClaves] = useState(VACIA);
  const lista = claves.actual !== '' && REGLAS.every(([, cumple]) => cumple(claves));

  useEffect(() => {
    if (hash === '#seguridad') ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [hash]);

  const cambiar = useMutation({
    mutationFn: () =>
      cambiarMiPasswordRequest({ passwordActual: claves.actual, passwordNueva: claves.nueva }),
    onSuccess: () => {
      toast.success('Contraseña actualizada', 'Ingresa otra vez con la nueva.');
      // El servidor ya cerró todas las sesiones, también esta.
      return logout();
    },
    onError: (err) => toast.error('No se pudo cambiar', extraerErrorApi(err).message),
  });

  const campo = (name, label, icon, autoComplete) => (
    <Input
      label={label}
      type="password"
      name={name}
      icon={icon}
      autoComplete={autoComplete}
      required
      maxLength={100}
      value={claves[name]}
      onChange={(e) => setClaves((c) => ({ ...c, [name]: e.target.value }))}
    />
  );

  return (
    <div ref={ref} id="seguridad" className="flex *:flex-1">
      <PanelCard
        icon={KeyRound}
        title="Contraseña"
        subtitle="Usa una que no repitas en otros sitios"
        accent="ambar"
      >
        <form
          className="flex flex-1 flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            cambiar.mutate();
          }}
        >
          {campo('actual', 'Contraseña actual', Lock, 'current-password')}
          <div className="grid gap-4 sm:grid-cols-2">
            {campo('nueva', 'Contraseña nueva', KeyRound, 'new-password')}
            {campo('repetida', 'Repite la nueva', ShieldCheck, 'new-password')}
          </div>
          <ul className="flex flex-wrap gap-1.5">
            {REGLAS.map(([texto, cumple]) => {
              const bien = cumple(claves);
              return (
                <li
                  key={texto}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition duration-300 ${bien ? 'bg-verde text-tinta' : 'bg-tinta/5 text-tinta/65'}`}
                >
                  <Check className={`size-3.5 ${bien ? '' : 'opacity-40'}`} aria-hidden="true" />
                  {texto}
                </li>
              );
            })}
          </ul>
          <p className="flex items-center gap-2 rounded-xl bg-ambar/15 p-3 text-xs font-semibold">
            <ShieldAlert className="size-4 shrink-0 text-ambar-oscuro" aria-hidden="true" />
            Al cambiarla se cierran todas tus sesiones y tendrás que volver a ingresar.
          </p>
          <Button
            type="submit"
            className="mt-auto self-center"
            loading={cambiar.isPending}
            disabled={!lista}
          >
            <KeyRound /> Cambiar contraseña
          </Button>
        </form>
      </PanelCard>
    </div>
  );
}
