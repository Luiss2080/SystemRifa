import { CircleHelp, MessageCircle, Ticket } from 'lucide-react';
import { Canales } from '../components/paginas/Canales.jsx';
import { Horario } from '../components/paginas/Horario.jsx';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { Mensaje } from '../components/paginas/Mensaje.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { fotoCausa } from '../datos/fotos.js';

export function ContactoPage() {
  return (
    <>
      <Portada
        titulo="Hablemos,"
        resalte="estamos para ayudarte"
        miga="Contacto"
        icon={MessageCircle}
        foto={fotoCausa('salud')}
        texto="Un pago, un premio o una causa nueva: elige el canal que te quede más cómodo."
      />
      <Canales />
      <Mensaje />
      <Horario />
      <Llamado
        titulo="Quizá ya está"
        resalte="respondido"
        texto="Las dudas más comunes sobre reservas, pagos y sorteos tienen su respuesta."
        acciones={[
          { texto: 'Preguntas frecuentes', to: '/preguntas-frecuentes', icon: CircleHelp },
          { texto: 'Ver las rifas', to: '/explorar', icon: Ticket },
        ]}
      />
    </>
  );
}
