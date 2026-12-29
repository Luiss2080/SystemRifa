import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { extraerErrorApi } from '../../utils/apiError.js';
import { guardarCorreo, leerCorreo } from '../../utils/correoRecordado.js';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { useToast } from '../ui/Toast.jsx';
import { AccesoRapido } from './AccesoRapido.jsx';
import { AvisoError } from './AvisoError.jsx';
import { RecuperarAcceso } from './RecuperarAcceso.jsx';

/** Luz que cruza el botón cada pocos segundos. */
const Brillo = () => (
  <span
    className="absolute inset-y-0 left-0 w-1/4 animate-luz bg-linear-to-r from-transparent via-white/40 to-transparent"
    aria-hidden="true"
  />
);

export function FormularioIngreso() {
  const { login } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState(leerCorreo);
  const [recordar, setRecordar] = useState(() => Boolean(leerCorreo()));
  const [recuperando, setRecuperando] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function ingresar(e) {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const { usuario } = await login({ email: email.trim(), password });
      guardarCorreo(recordar ? email.trim() : '');
      toast.success(`¡Hola, ${usuario.nombres.split(' ')[0]}!`, 'Qué bueno tenerte de vuelta.');
      navigate(state?.from || '/panel', { replace: true });
    } catch (err) {
      setError(extraerErrorApi(err).message);
      setEnviando(false);
    }
  }

  if (recuperando)
    return <RecuperarAcceso correo={email.trim()} onVolver={() => setRecuperando(false)} />;

  return (
    <form onSubmit={ingresar} className="escalonado space-y-4">
      <AvisoError>{error}</AvisoError>
      <AccesoRapido
        correo={email}
        onElegir={(correo, clave) => {
          setEmail(correo);
          setPassword(clave);
        }}
      />
      <Input
        label="Correo electrónico"
        type="email"
        name="email"
        icon={Mail}
        autoComplete="email"
        required
        placeholder="nombre@correo.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Input
        label="Contraseña"
        type="password"
        name="password"
        icon={Lock}
        autoComplete="current-password"
        required
        placeholder="Tu contraseña"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <label className="flex cursor-pointer items-center gap-2 font-semibold text-tinta/80">
          <input
            type="checkbox"
            checked={recordar}
            onChange={(e) => setRecordar(e.target.checked)}
            className="size-4 cursor-pointer accent-petroleo"
          />
          Recordar mi correo
        </label>
        <button
          type="button"
          onClick={() => setRecuperando(true)}
          className="font-bold text-petroleo-oscuro underline-offset-4 hover:underline"
        >
          No puedo entrar
        </button>
      </div>
      <Button type="submit" size="lg" loading={enviando} className="w-full">
        <Brillo /> Ingresar <ArrowRight />
      </Button>
    </form>
  );
}
