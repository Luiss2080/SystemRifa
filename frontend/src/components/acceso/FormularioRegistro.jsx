import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AtSign, Check, Lock, Mail, Phone, UserPlus, UserRound } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { extraerErrorApi } from '../../utils/apiError.js';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { useToast } from '../ui/Toast.jsx';
import { AvisoError } from './AvisoError.jsx';

const VACIO = { nombres: '', apellidos: '', alias: '', telefono: '', email: '', password: '' };

const REGLAS = [
  ['8 caracteres', (clave) => clave.length >= 8],
  ['Una letra', (clave) => /[A-Za-z]/.test(clave)],
  ['Un número', (clave) => /\d/.test(clave)],
];

const CAMPOS = [
  { name: 'nombres', label: 'Nombres', icon: UserRound, autoComplete: 'given-name', minLength: 2, maxLength: 80 },
  { name: 'apellidos', label: 'Apellidos', icon: UserRound, autoComplete: 'family-name', minLength: 2, maxLength: 80 },
  { name: 'alias', label: 'Alias público', icon: AtSign, autoComplete: 'nickname', minLength: 3, maxLength: 40, placeholder: 'Se muestra si ganas' },
  { name: 'telefono', label: 'Celular (opcional)', type: 'tel', icon: Phone, autoComplete: 'tel', minLength: 6, maxLength: 20, required: false },
];

export function FormularioRegistro() {
  const { registro, login } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [datos, setDatos] = useState(VACIO);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiar = ({ target }) => setDatos((d) => ({ ...d, [target.name]: target.value }));

  async function crear(e) {
    e.preventDefault();
    setError('');
    if (!REGLAS.every(([, cumple]) => cumple(datos.password))) {
      setError('La contraseña necesita 8 caracteres, una letra y un número.');
      return;
    }
    setEnviando(true);
    try {
      const { password, ...resto } = datos;
      const limpios = Object.fromEntries(Object.entries(resto).map(([k, v]) => [k, v.trim()]));
      await registro({ ...limpios, telefono: limpios.telefono || null, password });
      await login({ email: limpios.email, password });
      toast.success('Tu cuenta está lista', 'Ya puedes elegir tus números.');
      navigate(state?.from || '/panel', { replace: true });
    } catch (err) {
      setError(extraerErrorApi(err).message);
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={crear} className="escalonado space-y-3.5">
      <AvisoError>{error}</AvisoError>
      <div className="grid gap-3.5 sm:grid-cols-2">
        {CAMPOS.map((campo) => (
          <Input
            key={campo.name}
            required
            value={datos[campo.name]}
            onChange={cambiar}
            {...campo}
          />
        ))}
      </div>
      <Input
        label="Correo electrónico"
        type="email"
        name="email"
        icon={Mail}
        autoComplete="email"
        required
        maxLength={120}
        placeholder="nombre@correo.com"
        value={datos.email}
        onChange={cambiar}
      />
      <Input
        label="Contraseña"
        type="password"
        name="password"
        icon={Lock}
        autoComplete="new-password"
        required
        maxLength={100}
        value={datos.password}
        onChange={cambiar}
      />
      <ul className="flex flex-wrap gap-1.5">
        {REGLAS.map(([texto, cumple]) => {
          const bien = cumple(datos.password);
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
      <Button type="submit" size="lg" loading={enviando} className="w-full">
        <UserPlus /> Crear mi cuenta
      </Button>
    </form>
  );
}
