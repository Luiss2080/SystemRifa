import { REDES } from '../../datos/redes.js';
import { LogoRed } from '../ui/Redes.jsx';

const WHATSAPP = REDES.find(({ id }) => id === 'whatsapp');

export function LogoWhatsApp({ className = 'size-4' }) {
  return <LogoRed red={WHATSAPP} className={className} />;
}
