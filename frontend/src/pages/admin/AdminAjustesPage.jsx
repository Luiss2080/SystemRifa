import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Megaphone, Settings2, Share2, Wallet } from 'lucide-react';
import { AjusteAnuncio } from '../../components/ajustes/AjusteAnuncio.jsx';
import { AjusteCobro } from '../../components/ajustes/AjusteCobro.jsx';
import { AjusteContacto } from '../../components/ajustes/AjusteContacto.jsx';
import { PanelHero, PanelKpiGrid } from '../../components/panel/PanelKit.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ErrorState, Spinner } from '../../components/ui/Feedback.jsx';
import { getTodosAjustesApi } from '../../features/atencion/atencionApi.js';
import { formatearFecha, formatearFechaCorta, parteDe } from '../../utils/format.js';
import { useEstadoUrl } from '../../hooks/useEstadoUrl.js';
import { PanelPestanas } from '../../components/panel/Pestanas.jsx';

const FICHAS = [
  { id: 'cobro', texto: 'Cobro', Formulario: AjusteCobro },
  { id: 'contacto', texto: 'Contacto', Formulario: AjusteContacto },
  { id: 'anuncio', texto: 'Anuncio', Formulario: AjusteAnuncio },
];

const INICIAL = { seccion: 'cobro' };
const COBRO = ['qr', 'banco', 'titular', 'cuenta'];
/** Redes con perfil propio; WhatsApp usa el número de contacto. */
const PERFILES = ['tiktok', 'whatsapp', 'instagram', 'facebook', 'x'];

/** Datos del sitio que administración cambia sin tocar el código. */
export function AdminAjustesPage() {
  const [elegida, setElegida] = useEstadoUrl(INICIAL);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['ajustes', 'todos'],
    queryFn: getTodosAjustesApi,
  });
  const { id: ficha, Formulario } = FICHAS.find(({ id }) => id === elegida.seccion) ?? FICHAS[0];
  const ajustes = data?.ajustes ?? {};
  const ajuste = ajustes[ficha];
  const propias = FICHAS.filter(({ id }) => ajustes[id]).length;
  const deCobro = COBRO.filter((campo) => ajustes.cobro?.valor?.[campo]).length;
  const conPerfil = PERFILES.filter((red) => ajustes.contacto?.valor?.[red]).length;

  return (
    <>
      <PanelHero
        icon={Settings2}
        title="Ajustes"
        resalte="del sitio"
        subtitle="Cómo se cobra, por dónde se atiende y qué se anuncia en la web."
        actions={
          <Button to="/" variant="amber">
            <ExternalLink /> Ver la web
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Secciones propias', value: propias, icon: Settings2, trendText: `de ${FICHAS.length} secciones`, texto: 'Guardadas por administración', parte: parteDe(propias, FICHAS.length) },
          { label: 'Datos de cobro', value: deCobro, icon: Wallet, trendText: `de ${COBRO.length} datos`, texto: 'QR, banco, titular y cuenta', parte: parteDe(deCobro, COBRO.length) },
          { label: 'Redes con perfil', value: conPerfil, icon: Share2, trendText: `de ${PERFILES.length} redes`, texto: 'Las demás se rotulan de ejemplo', parte: parteDe(conPerfil, PERFILES.length) },
          { label: 'Anuncio', value: ajustes.anuncio?.valor?.activo ? 'Encendido' : 'Apagado', icon: Megaphone, trendText: ajustes.anuncio ? formatearFechaCorta(ajustes.anuncio.actualizadoEn) : 'Sin escribir', texto: 'Barra sobre el menú de la web' },
        ]}
      />
      <PanelPestanas
        pestanas={{
          label: 'Sección de ajustes',
          value: ficha,
          onChange: (valor) => setElegida({ seccion: valor }),
          options: FICHAS.map(({ id, texto }) => ({ value: id, label: texto })),
        }}
      >
        <span className="px-2 text-xs text-tinta/70">
          {ajuste ? `Último cambio: ${formatearFecha(ajuste.actualizadoEn)}` : 'Usa los valores iniciales'}
        </span>
      </PanelPestanas>
      {isError && <ErrorState onRetry={refetch} />}
      {isPending && <Spinner size="lg" className="mx-auto my-12" />}
      {data && <Formulario key={ficha} guardado={ajuste?.valor} />}
    </>
  );
}
