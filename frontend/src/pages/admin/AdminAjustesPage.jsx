import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Headset, Megaphone, Settings2, Wallet } from 'lucide-react';
import { AjusteAnuncio } from '../../components/ajustes/AjusteAnuncio.jsx';
import { AjusteCobro } from '../../components/ajustes/AjusteCobro.jsx';
import { AjusteContacto } from '../../components/ajustes/AjusteContacto.jsx';
import { PanelHero } from '../../components/panel/PanelKit.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ErrorState, Spinner } from '../../components/ui/Feedback.jsx';
import { Fichas } from '../../components/ui/Fichas.jsx';
import { getTodosAjustesApi } from '../../features/atencion/atencionApi.js';
import { formatearFecha } from '../../utils/format.js';

const FICHAS = [
  { id: 'cobro', texto: 'Cobro', icon: Wallet, acento: 'acento-verde', Formulario: AjusteCobro },
  { id: 'contacto', texto: 'Contacto', icon: Headset, acento: 'acento-petroleo', Formulario: AjusteContacto },
  { id: 'anuncio', texto: 'Anuncio', icon: Megaphone, acento: 'acento-ambar', Formulario: AjusteAnuncio },
];

/** Datos del sitio que administración cambia sin tocar el código. */
export function AdminAjustesPage() {
  const [ficha, setFicha] = useState('cobro');
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['ajustes', 'todos'],
    queryFn: getTodosAjustesApi,
  });
  const { acento, Formulario } = FICHAS.find(({ id }) => id === ficha);
  const ajuste = data?.ajustes[ficha];

  return (
    <>
      <PanelHero
        icon={Settings2}
        sobre="Sistema"
        title="Ajustes"
        resalte="del sitio"
        subtitle="Cómo se cobra, por dónde se atiende y qué se anuncia en la web."
        actions={
          <Button to="/" variant="vidrio" size="sm">
            <ExternalLink /> Ver la web
          </Button>
        }
      />
      <div className={`flex flex-wrap items-center justify-between gap-3 ${acento}`}>
        <Fichas etiqueta="Sección de ajustes" fichas={FICHAS} activa={ficha} onChange={setFicha} className="mx-0!" />
        <p className="text-xs text-tinta/70">
          {ajuste ? `Último cambio: ${formatearFecha(ajuste.actualizadoEn)}` : 'Usa los valores iniciales'}
        </p>
      </div>
      {isError && <ErrorState onRetry={refetch} />}
      {isPending && <Spinner size="lg" className="mx-auto my-12" />}
      {data && <Formulario key={ficha} guardado={ajuste?.valor} />}
    </>
  );
}
