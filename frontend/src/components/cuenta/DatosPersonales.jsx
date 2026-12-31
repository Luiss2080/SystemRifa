import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { AtSign, Mail, Phone, Save, UserRound } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { updateMiPerfilRequest } from '../../features/auth/authApi.js';
import { extraerErrorApi } from '../../utils/apiError.js';
import { PanelCard } from '../panel/Hero.jsx';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { useToast } from '../ui/Toast.jsx';

const CAMPOS = [
  { name: 'nombres', label: 'Nombres', icon: UserRound, autoComplete: 'given-name', minLength: 2, maxLength: 80, required: true },
  { name: 'apellidos', label: 'Apellidos', icon: UserRound, autoComplete: 'family-name', minLength: 2, maxLength: 80, required: true },
  { name: 'alias', label: 'Alias público', icon: AtSign, autoComplete: 'nickname', minLength: 3, maxLength: 40, required: true, helperText: 'Se muestra si ganas un sorteo.' },
  { name: 'telefono', label: 'Celular', type: 'tel', icon: Phone, autoComplete: 'tel', minLength: 6, maxLength: 20, helperText: 'Para coordinar la entrega.' },
];

/** Formulario con los datos de la cuenta. */
export function DatosPersonales() {
  const { usuario, recargarPerfil } = useAuth();
  const toast = useToast();
  const [datos, setDatos] = useState(() =>
    Object.fromEntries(CAMPOS.map(({ name }) => [name, usuario[name] ?? '']))
  );
  const sinCambios = CAMPOS.every(({ name }) => datos[name].trim() === (usuario[name] ?? ''));

  const guardar = useMutation({
    mutationFn: async () => {
      const limpios = Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, v.trim()]));
      await updateMiPerfilRequest({ ...limpios, telefono: limpios.telefono || null });
      await recargarPerfil();
    },
    onSuccess: () => toast.success('Datos guardados', 'Tu perfil está al día.'),
    onError: (err) => toast.error('No se pudo guardar', extraerErrorApi(err).message),
  });

  return (
    <PanelCard
      icon={UserRound}
      title="Datos personales"
      subtitle="Solo tu alias y tus iniciales son públicos"
      accent="verde"
    >
      <form
        className="flex flex-1 flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          guardar.mutate();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {CAMPOS.map((campo) => (
            <Input
              key={campo.name}
              value={datos[campo.name]}
              onChange={({ target }) => setDatos((d) => ({ ...d, [target.name]: target.value }))}
              {...campo}
            />
          ))}
        </div>
        <Input
          label="Correo electrónico"
          name="correo"
          icon={Mail}
          value={usuario.email}
          disabled
          helperText="Con este correo inicias sesión. No se puede cambiar desde aquí."
        />
        <Button
          type="submit"
          className="mt-auto self-center"
          loading={guardar.isPending}
          disabled={sinCambios}
        >
          <Save /> Guardar cambios
        </Button>
      </form>
    </PanelCard>
  );
}
