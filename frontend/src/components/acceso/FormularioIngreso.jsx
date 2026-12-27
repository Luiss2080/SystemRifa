import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { extraerErrorApi } from '../../utils/apiError.js';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { useToast } from '../ui/Toast.jsx';
import { AvisoError } from './AvisoError.jsx';

const {
  DEV,
  VITE_DEMO_ADMIN_EMAIL,
  VITE_DEMO_ADMIN_PASSWORD,
  VITE_DEMO_ORG_EMAIL,
  VITE_DEMO_ORG_PASSWORD,
  VITE_DEMO_PART1_EMAIL,
  VITE_DEMO_PART1_PASSWORD,
} = import.meta.env;

/** Cuentas de prueba, solo en desarrollo y si están en `.env.development.local`. */
const CUENTAS = [
  ['Administración', VITE_DEMO_ADMIN_EMAIL, VITE_DEMO_ADMIN_PASSWORD],
  ['Organización', VITE_DEMO_ORG_EMAIL, VITE_DEMO_ORG_PASSWORD],
  ['Participante', VITE_DEMO_PART1_EMAIL, VITE_DEMO_PART1_PASSWORD],
].filter(([, correo, clave]) => DEV && correo && clave);

export function FormularioIngreso() {
  const { login } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function ingresar(e) {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const { usuario } = await login({ email: email.trim(), password });
      toast.success(`¡Hola, ${usuario.nombres.split(' ')[0]}!`, 'Qué bueno tenerte de vuelta.');
      navigate(state?.from || '/panel', { replace: true });
    } catch (err) {
      setError(extraerErrorApi(err).message);
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={ingresar} className="escalonado space-y-4">
      <AvisoError>{error}</AvisoError>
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
      <Button type="submit" size="lg" loading={enviando} className="w-full">
        Ingresar <ArrowRight />
      </Button>
      {CUENTAS.length > 0 && (
        <div className="rounded-2xl border border-dashed border-ambar bg-ambar/10 p-3">
          <p className="mb-2 text-center text-xs font-bold text-ambar-oscuro">
            Cuentas de prueba (solo en desarrollo)
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {CUENTAS.map(([nombre, correo, clave]) => (
              <button
                key={nombre}
                type="button"
                onClick={() => {
                  setEmail(correo);
                  setPassword(clave);
                }}
                className="rounded-full bg-white px-3 py-1.5 text-xs font-bold shadow-sm ring-1 ring-ambar/50 transition hover:-translate-y-0.5 hover:bg-ambar"
              >
                {nombre}
              </button>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}
