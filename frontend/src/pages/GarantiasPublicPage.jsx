import { MessageCircle, ShieldCheck, Trophy } from 'lucide-react';
import { PublicoPrivado } from '../components/paginas/PublicoPrivado.jsx';
import { Compromisos } from '../components/paginas/Compromisos.jsx';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { PruebaAzar } from '../components/paginas/PruebaAzar.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { FOTOS } from '../datos/fotos.js';

export function GarantiasPublicPage() {
  return (
    <>
      <Portada
        titulo="Jugar tranquilo"
        resalte="también es ganar"
        miga="Garantías"
        icon={ShieldCheck}
        foto={FOTOS.ambiente}
        texto="Estas son las reglas que protegen tu dinero, tus números y tus datos."
      />
      <Compromisos />
      <PruebaAzar />
      <PublicoPrivado />
      <Llamado
        titulo="¿Viste algo"
        resalte="que no cuadra?"
        texto="Escríbenos con el número de tu pago o el nombre de la rifa y lo revisamos."
        acciones={[
          { texto: 'Contactar al equipo', to: '/contacto', icon: MessageCircle },
          { texto: 'Ver los resultados', to: '/sorteos', icon: Trophy },
        ]}
      />
    </>
  );
}
