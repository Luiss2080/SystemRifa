import { CircleHelp, Gauge, Ticket } from 'lucide-react';
import { Comparativa } from '../components/inicio/Comparativa.jsx';
import { EstadosNumero } from '../components/paginas/EstadosNumero.jsx';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { Practica } from '../components/paginas/Practica.jsx';
import { Recorrido } from '../components/paginas/Recorrido.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { FOTOS } from '../datos/fotos.js';

export function ComoFuncionaPage() {
  return (
    <>
      <Portada
        titulo="De tu número"
        resalte="al sorteo"
        miga="Cómo funciona"
        icon={Gauge}
        foto={FOTOS.voluntarios}
        texto="Así se reserva, se paga y se sortea. Incluye una rifa de práctica para que pierdas el miedo."
      >
        <Button to="/explorar">
          <Ticket /> Ver las rifas abiertas
        </Button>
      </Portada>
      <Recorrido />
      <Practica />
      <EstadosNumero />
      <Comparativa />
      <Llamado
        titulo="¿Te quedó"
        resalte="alguna duda?"
        texto="Revisa las preguntas frecuentes o empieza a elegir tus números."
        acciones={[
          { texto: 'Elegir mis números', to: '/explorar', icon: Ticket },
          { texto: 'Preguntas frecuentes', to: '/preguntas-frecuentes', icon: CircleHelp },
        ]}
      />
    </>
  );
}
