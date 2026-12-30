import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { FullPageSpinner } from './components/ui/Feedback.jsx';
import { ToastProvider } from './components/ui/Toast.jsx';
import { AuthProvider } from './features/auth/AuthContext.jsx';
import { AdaptiveLayout, PanelLayout, PublicLayout } from './layouts/Layouts.jsx';
import { InicioPage } from './pages/InicioPage.jsx';
import { RequireAuth } from './routes/RequireAuth.jsx';
import { RequirePermiso } from './routes/RequirePermiso.jsx';

/** Carga la página solo cuando se visita. El nombre del archivo es el de su componente. */
const pagina = (cargar, nombre) => lazy(() => cargar().then((m) => ({ default: m[nombre] })));

const Acceso = pagina(() => import('./pages/acceso/AccesoPage.jsx'), 'AccesoPage');
const Forbidden = pagina(() => import('./pages/ForbiddenPage.jsx'), 'ForbiddenPage');
const NotFound = pagina(() => import('./pages/NotFoundPage.jsx'), 'NotFoundPage');
const Catalogo = pagina(() => import('./pages/CatalogoPage.jsx'), 'CatalogoPage');
const CalendarioWeb = pagina(() => import('./pages/CalendarioPage.jsx'), 'CalendarioPage');
const Premios = pagina(() => import('./pages/PremiosPage.jsx'), 'PremiosPage');
const Verificar = pagina(() => import('./pages/VerificarPage.jsx'), 'VerificarPage');
const Legales = pagina(() => import('./pages/LegalesPage.jsx'), 'LegalesPage');
const Causas = pagina(() => import('./pages/CausasPublicPage.jsx'), 'CausasPublicPage');
const CausaDetalle = pagina(() => import('./pages/CausaDetallePage.jsx'), 'CausaDetallePage');
const Novedades = pagina(() => import('./pages/NovedadesPage.jsx'), 'NovedadesPage');
const NovedadesPanel = pagina(() => import('./pages/panel/NovedadesPanelPage.jsx'), 'NovedadesPanelPage');
const Sorteos = pagina(() => import('./pages/SorteosPublicPage.jsx'), 'SorteosPublicPage');
const ComoFunciona = pagina(() => import('./pages/ComoFuncionaPage.jsx'), 'ComoFuncionaPage');
const Garantias = pagina(() => import('./pages/GarantiasPublicPage.jsx'), 'GarantiasPublicPage');
const Preguntas = pagina(() => import('./pages/PreguntasFrecuentesPage.jsx'), 'PreguntasFrecuentesPage');
const Contacto = pagina(() => import('./pages/ContactoPage.jsx'), 'ContactoPage');
const Organizar = pagina(() => import('./pages/OrganizarPublicPage.jsx'), 'OrganizarPublicPage');
const RifaDetalle = pagina(() => import('./pages/RifaDetallePage.jsx'), 'RifaDetallePage');
const Resultado = pagina(() => import('./pages/ResultadoPublicoPage.jsx'), 'ResultadoPublicoPage');
const Resumen = pagina(() => import('./pages/panel/ResumenPage.jsx'), 'ResumenPage');
const Perfil = pagina(() => import('./pages/PerfilPage.jsx'), 'PerfilPage');
const MisTickets = pagina(() => import('./pages/MisTicketsPage.jsx'), 'MisTicketsPage');
const MisPagos = pagina(() => import('./pages/MisPagosPage.jsx'), 'MisPagosPage');
const MisFavoritas = pagina(() => import('./pages/MisFavoritasPage.jsx'), 'MisFavoritasPage');
const MisLogros = pagina(() => import('./pages/MisLogrosPage.jsx'), 'MisLogrosPage');
const AdminApoyos = pagina(() => import('./pages/admin/AdminApoyosPage.jsx'), 'AdminApoyosPage');
const Notificaciones = pagina(() => import('./pages/NotificacionesPage.jsx'), 'NotificacionesPage');
const NuevaSolicitud = pagina(() => import('./pages/panel/NuevaSolicitudPage.jsx'), 'NuevaSolicitudPage');
const MisSolicitudes = pagina(() => import('./pages/panel/MisSolicitudesPage.jsx'), 'MisSolicitudesPage');
const Rifas = pagina(() => import('./pages/panel/OrganizadorRifasPage.jsx'), 'OrganizadorRifasPage');
const RifaGestion = pagina(() => import('./pages/panel/OrganizadorRifaGestionPage.jsx'), 'OrganizadorRifaGestionPage');
const AdminSolicitudes = pagina(() => import('./pages/admin/AdminSolicitudesPage.jsx'), 'AdminSolicitudesPage');
const AdminPagos = pagina(() => import('./pages/admin/AdminPagosPage.jsx'), 'AdminPagosPage');
const AdminCausas = pagina(() => import('./pages/admin/AdminCausasPage.jsx'), 'AdminCausasPage');
const AdminUsuarios = pagina(() => import('./pages/admin/AdminUsuariosPage.jsx'), 'AdminUsuariosPage');
const AdminRoles = pagina(() => import('./pages/admin/AdminRolesPage.jsx'), 'AdminRolesPage');
const AdminPlantillas = pagina(() => import('./pages/admin/AdminPlantillasPage.jsx'), 'AdminPlantillasPage');
const AdminReportes = pagina(() => import('./pages/admin/AdminReportesPage.jsx'), 'AdminReportesPage');
const AdminAuditoria = pagina(() => import('./pages/admin/AdminAuditoriaPage.jsx'), 'AdminAuditoriaPage');
const AdminRifas = pagina(() => import('./pages/admin/AdminRifasPage.jsx'), 'AdminRifasPage');
const AdminEntregas = pagina(() => import('./pages/admin/AdminEntregasPage.jsx'), 'AdminEntregasPage');
const Calendario = pagina(() => import('./pages/panel/CalendarioPage.jsx'), 'CalendarioPage');
const Participantes = pagina(() => import('./pages/panel/ParticipantesPage.jsx'), 'ParticipantesPage');
const SalaSorteo = pagina(() => import('./pages/panel/SalaSorteoPage.jsx'), 'SalaSorteoPage');
const AdminConsultas = pagina(() => import('./pages/admin/AdminConsultasPage.jsx'), 'AdminConsultasPage');
const AdminAjustes = pagina(() => import('./pages/admin/AdminAjustesPage.jsx'), 'AdminAjustesPage');
const Ayuda = pagina(() => import('./pages/panel/AyudaPage.jsx'), 'AyudaPage');

const GESTION_RIFAS = [
  ['rifas', 'administrar'],
  ['premios', 'crud'],
  ['sorteos', 'realizar'],
  ['ganadores', 'publicar'],
];

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 15_000 } },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<FullPageSpinner />}>
              <Rutas />
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

function Rutas() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<InicioPage />} />
      </Route>
      <Route path="/login" element={<Acceso />} />
      <Route path="/registro" element={<Acceso />} />

      {/* Se ven con el marco de la web o, con sesión, dentro del panel. */}
      <Route element={<AdaptiveLayout />}>
        <Route path="/explorar" element={<Catalogo />} />
        <Route path="/calendario" element={<CalendarioWeb />} />
        <Route path="/premios" element={<Premios />} />
        <Route path="/verificar" element={<Verificar />} />
        <Route path="/legales" element={<Legales />} />
        <Route path="/causas" element={<Causas />} />
        <Route path="/causas/:id" element={<CausaDetalle />} />
        <Route path="/novedades" element={<Novedades />} />
        <Route path="/sorteos" element={<Sorteos />} />
        <Route path="/como-funciona" element={<ComoFunciona />} />
        <Route path="/garantias" element={<Garantias />} />
        <Route path="/preguntas-frecuentes" element={<Preguntas />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/organizar" element={<Organizar />} />
        <Route path="/rifas/:id" element={<RifaDetalle />} />
        <Route path="/rifas/:id/resultado" element={<Resultado />} />
        <Route path="/403" element={<Forbidden />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<RequireAuth />}>
        {/* Pantalla completa para proyectar: va sin el marco del panel. */}
        <Route element={<RequirePermiso recurso="sorteos" accion="realizar" />}>
          <Route path="/organizador/rifas/:id/sala" element={<SalaSorteo />} />
        </Route>
        <Route element={<PanelLayout />}>
          <Route path="/panel" element={<Resumen />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/mis-tickets" element={<MisTickets />} />
          <Route path="/mis-pagos" element={<MisPagos />} />
          <Route path="/mis-favoritas" element={<MisFavoritas />} />
          <Route path="/mis-logros" element={<MisLogros />} />
          <Route element={<RequirePermiso recurso="apoyos" accion="moderar" />}>
            <Route path="/admin/apoyos" element={<AdminApoyos />} />
          </Route>
          <Route path="/notificaciones" element={<Notificaciones />} />
          <Route path="/ayuda" element={<Ayuda />} />
          <Route element={<RequirePermiso recurso="solicitudes" accion="crear" />}>
            <Route path="/solicitudes/nueva" element={<NuevaSolicitud />} />
            <Route path="/solicitudes/mias" element={<MisSolicitudes />} />
          </Route>
          <Route element={<RequirePermiso anyOf={GESTION_RIFAS} />}>
            <Route path="/organizador/rifas" element={<Rifas />} />
            <Route path="/organizador/rifas/:id" element={<RifaGestion />} />
          </Route>
          <Route element={<RequirePermiso recurso="rifas" accion="administrar" />}>
            <Route path="/organizador/participantes" element={<Participantes />} />
            <Route path="/panel/calendario" element={<Calendario />} />
          </Route>
          <Route element={<RequirePermiso recurso="ganadores" accion="publicar" />}>
            <Route path="/admin/entregas" element={<AdminEntregas />} />
          </Route>
          <Route element={<RequirePermiso recurso="solicitudes" accion="revisar" />}>
            <Route path="/admin/rifas" element={<AdminRifas />} />
            <Route path="/admin/solicitudes" element={<AdminSolicitudes />} />
          </Route>
          <Route element={<RequirePermiso recurso="pagos" accion="verificar" />}>
            <Route path="/admin/pagos" element={<AdminPagos />} />
          </Route>
          <Route element={<RequirePermiso recurso="novedades" accion="publicar" />}>
            <Route path="/panel/novedades" element={<NovedadesPanel />} />
          </Route>
          <Route element={<RequirePermiso recurso="causas" accion="crud" />}>
            <Route path="/admin/causas" element={<AdminCausas />} />
          </Route>
          <Route element={<RequirePermiso recurso="usuarios" accion="leer" />}>
            <Route path="/admin/usuarios" element={<AdminUsuarios />} />
          </Route>
          <Route
            element={<RequirePermiso anyOf={[['roles', 'administrar'], ['permisos', 'administrar']]} />}
          >
            <Route path="/admin/roles" element={<AdminRoles />} />
          </Route>
          <Route element={<RequirePermiso recurso="consultas" accion="atender" />}>
            <Route path="/admin/consultas" element={<AdminConsultas />} />
          </Route>
          <Route element={<RequirePermiso recurso="ajustes" accion="administrar" />}>
            <Route path="/admin/ajustes" element={<AdminAjustes />} />
          </Route>
          <Route element={<RequirePermiso recurso="plantillas" accion="administrar" />}>
            <Route path="/admin/plantillas" element={<AdminPlantillas />} />
          </Route>
          <Route element={<RequirePermiso recurso="reportes" accion="leer" />}>
            <Route path="/admin/reportes" element={<AdminReportes />} />
            <Route path="/admin/auditoria" element={<AdminAuditoria />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
