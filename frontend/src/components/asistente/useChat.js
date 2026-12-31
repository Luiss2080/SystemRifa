import { useEffect, useRef, useState } from 'react';
import { responder, SALUDO, temaPorId } from '../../datos/asistente.js';
import { getCatalogoRifas } from '../../features/rifas/publicApi.js';
import { useAjustes } from '../../hooks/useAjustes.js';

const PAUSA_MS = 650;
const CLAVE = 'rifas_chat_boli';
let siguienteId = 1;
const crear = (datos) => ({ id: siguienteId++, ...datos });
const inicio = () => [crear({ texto: SALUDO })];

function recuperar() {
  try {
    const guardado = JSON.parse(sessionStorage.getItem(CLAVE));
    if (!Array.isArray(guardado) || !guardado.length) return inicio();
    siguienteId = Math.max(...guardado.map((m) => m.id)) + 1;
    return guardado;
  } catch {
    return inicio();
  }
}

/** Conversación con Boli. Se conserva al cerrar la ventana y durante la sesión del navegador. */
export function useChat() {
  const [mensajes, setMensajes] = useState(recuperar);
  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(mensajes.slice(-40)));
    } catch {
      /* sin almacenamiento disponible */
    }
  }, [mensajes]);
  const [escribiendo, setEscribiendo] = useState(false);
  const turno = useRef(0);
  const { contacto } = useAjustes();

  useEffect(() => () => void (turno.current += 1), []);

  async function contestar(pregunta, tema) {
    turno.current += 1;
    const mio = turno.current;
    setMensajes((lista) => [...lista, crear({ mio: true, texto: pregunta })]);
    setEscribiendo(true);
    const [rifas] = await Promise.all([
      tema.rifas ? rifasAbiertas() : null,
      new Promise((listo) => setTimeout(listo, PAUSA_MS)),
    ]);
    if (mio !== turno.current) return;
    const datos = datosDelTema(tema.id, contacto);
    const texto =
      rifas?.length === 0
        ? 'En este momento no hay rifas abiertas. Mira las causas mientras se publica la próxima.'
        : tema.texto + datos;
    const enlace = rifas?.length === 0 ? { texto: 'Conocer las causas', to: '/causas' } : tema.enlace;
    setEscribiendo(false);
    setMensajes((lista) => [...lista, crear({ texto, enlace, rifas, tema: tema.id })]);
  }

  return {
    mensajes,
    escribiendo,
    preguntar: (texto) => contestar(texto.trim(), responder(texto)),
    elegir: (id) => contestar(temaPorId(id).boton, temaPorId(id)),
    reiniciar: () => {
      turno.current += 1;
      setEscribiendo(false);
      setMensajes(inicio());
    },
  };
}

/** Los datos que cambian salen de Ajustes, no del guion del asistente. */
function datosDelTema(id, { telefono, textoHorario, ciudad }) {
  const datos = {
    contacto: ` WhatsApp: ${telefono}. ${textoHorario}`,
    horario: ` ${textoHorario}`,
    ubicacion: ` El equipo atiende desde ${ciudad}.`,
  };
  return datos[id] ?? '';
}

async function rifasAbiertas() {
  try {
    const { items } = await getCatalogoRifas({ page: 1, limit: 3 });
    return items;
  } catch {
    return null;
  }
}
