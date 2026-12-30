import { FilePlus2, Gauge, Megaphone, MessageCircle } from 'lucide-react';
import { CalculadoraCampana } from '../components/paginas/CalculadoraCampana.jsx';
import { EstadosSolicitud } from '../components/paginas/EstadosSolicitud.jsx';
import { ListaPrevia } from '../components/paginas/ListaPrevia.jsx';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { fotoCausa } from '../datos/fotos.js';
import { useAuth } from '../features/auth/AuthContext.jsx';

export function OrganizarPublicPage() {
  const { autenticado } = useAuth();
  return (
    <>
      <Portada
        titulo="Tu causa merece"
        resalte="una gran rifa"
        miga="Organizar una rifa"
        icon={Megaphone}
        foto={fotoCausa('alimento')}
        texto="Vende números en línea, recibe pagos verificados y sortea con un clic."
      >
        <Button to={autenticado ? '/solicitudes/nueva' : '/registro'}>
          <FilePlus2 /> {autenticado ? 'Enviar una solicitud' : 'Empezar ahora'}
        </Button>
        <Button to="/como-funciona" variant="vidrio">
          <Gauge /> Ver el proceso
        </Button>
      </Portada>
      <ListaPrevia />
      <CalculadoraCampana />
      <EstadosSolicitud />
      <Llamado
        titulo="¿Primera vez"
        resalte="organizando?"
        texto="Cuéntanos tu idea y te orientamos antes de que envíes la solicitud."
        acciones={[
          { texto: 'Hablar con el equipo', to: '/contacto', icon: MessageCircle },
          { texto: 'Ver otras causas', to: '/causas' },
        ]}
      />
    </>
  );
}
