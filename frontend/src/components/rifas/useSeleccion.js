import { useEffect, useState } from 'react';
import { useToast } from '../ui/Toast.jsx';

/** Tope de números por reserva que acepta la API. */
export const MAX_NUMEROS = 10;
const ordenar = (numeros) => [...numeros].sort((a, b) => a - b);

function leer(clave) {
  try {
    const guardado = JSON.parse(sessionStorage.getItem(clave));
    return Array.isArray(guardado) ? guardado : [];
  } catch {
    return [];
  }
}

const claveDe = (rifaId) => `rifa_sel_${rifaId}`;

/** Deja números marcados para que el tablero de esa rifa abra con ellos elegidos. */
export function preseleccionar(rifaId, numeros) {
  try {
    sessionStorage.setItem(claveDe(rifaId), JSON.stringify(numeros));
  } catch {
    // Sin almacenamiento, la persona los elige a mano en el tablero.
  }
}

/** Números elegidos en el tablero. Se conservan al iniciar sesión y se sueltan si alguien los toma. */
export function useSeleccion(rifaId, tickets) {
  const toast = useToast();
  const clave = claveDe(rifaId);
  const [guardados, setGuardados] = useState(() => leer(clave));
  const libres = tickets.filter((t) => t.estado === 'DISPONIBLE').map((t) => t.numeroTicket);
  const conjunto = new Set(libres);
  const elegidos = tickets.length ? guardados.filter((n) => conjunto.has(n)) : guardados;

  useEffect(() => {
    try {
      sessionStorage.setItem(clave, JSON.stringify(guardados));
    } catch {
      // Sin almacenamiento la selección dura lo que dure la página.
    }
  }, [clave, guardados]);

  function alternar(numero) {
    if (elegidos.includes(numero)) {
      setGuardados(elegidos.filter((n) => n !== numero));
    } else if (elegidos.length >= MAX_NUMEROS) {
      toast.info('Llegaste al tope', `Puedes reservar hasta ${MAX_NUMEROS} números a la vez.`);
    } else {
      setGuardados(ordenar([...elegidos, numero]));
    }
  }

  function alAzar(cantidad) {
    const piscina = libres.filter((n) => !elegidos.includes(n));
    const cupo = Math.min(cantidad, MAX_NUMEROS - elegidos.length, piscina.length);
    const nuevos = Array.from(
      { length: cupo },
      () => piscina.splice(Math.floor(Math.random() * piscina.length), 1)[0]
    );
    setGuardados(ordenar([...elegidos, ...nuevos]));
  }

  return {
    elegidos,
    alternar,
    alAzar,
    limpiar: () => setGuardados([]),
    quitar: (numeros) => setGuardados(elegidos.filter((n) => !numeros.includes(n))),
    puedeSumar: elegidos.length < MAX_NUMEROS && libres.length > elegidos.length,
  };
}
