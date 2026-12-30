import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { moduloDe, seccionesPara } from '../datos/menuPanel.js';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { resolverAccesoRol } from '../features/auth/roleAccess.js';
import { useContadores } from '../hooks/useContadores.js';
import { BarraSuperior } from './panel/BarraSuperior.jsx';
import { MenuLateral } from './panel/MenuLateral.jsx';
import { Recorrido } from './panel/Recorrido.jsx';

const CLAVE_MENU = 'rifas_menu_corto';
const NOMBRE_ROL = {
  ADMINISTRADOR: 'Administración',
  ORGANIZADOR: 'Organización',
  PARTICIPANTE: 'Participante',
};

/** Marco del sistema para quien inició sesión: menú lateral, barra superior y contenido. */
export function RoleShell({ children }) {
  const auth = useAuth();
  const { usuario, esAdmin, tieneAlgunPermiso, logout } = auth;
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const contadores = useContadores();
  const [corto, setCorto] = useState(() => localStorage.getItem(CLAVE_MENU) === '1');
  const [abierto, setAbierto] = useState(false);

  const secciones = useMemo(
    () => seccionesPara({ esAdmin, tieneAlgunPermiso }),
    [esAdmin, tieneAlgunPermiso]
  );
  const persona = {
    nombre: [usuario?.nombres, usuario?.apellidos].filter(Boolean).join(' ') || usuario?.alias,
    alias: usuario?.alias,
    rol: NOMBRE_ROL[resolverAccesoRol(auth).rolPrincipal],
  };

  useEffect(() => {
    setAbierto(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  function plegar() {
    localStorage.setItem(CLAVE_MENU, corto ? '0' : '1');
    setCorto(!corto);
  }

  async function salir() {
    await logout();
    navigate('/', { replace: true });
  }

  return (
    <div className="fondo-cuadricula min-h-screen bg-nube">
      <MenuLateral
        secciones={secciones}
        contadores={contadores}
        persona={persona}
        corto={corto}
        onPlegar={plegar}
        abierto={abierto}
        onSalir={salir}
      />
      {abierto && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setAbierto(false)}
          className="fixed inset-0 z-30 bg-tinta/45 backdrop-blur-xs lg:hidden"
        />
      )}
      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-300 ${corto ? 'lg:pl-18' : 'lg:pl-66'}`}
      >
        <BarraSuperior
          modulo={moduloDe(pathname)}
          secciones={secciones}
          contadores={contadores}
          persona={persona}
          onAbrirMenu={() => setAbierto(true)}
          onSalir={salir}
        />
        {children}
      </div>
      <Recorrido nombre={usuario?.nombres || usuario?.alias} />
    </div>
  );
}
