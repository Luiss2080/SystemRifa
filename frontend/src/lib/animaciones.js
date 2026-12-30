const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Grados que gira una tarjeta `inclina` cuando el cursor llega a su borde. */
const GIRO = 5;

const observador = new IntersectionObserver(
  (entradas) => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      observador.unobserve(target);
      if (!('espera' in target.dataset)) continue;
      delete target.dataset.espera;
      target.dataset.entra = '';
    }
  },
  { rootMargin: '0px 0px -8% 0px' }
);

function preparar(nodo) {
  if (nodo.dataset.visto !== undefined) return;
  nodo.dataset.visto = '';
  // Lo que ya está a la vista no se oculta, para que no parpadee.
  if (nodo.getBoundingClientRect().top > window.innerHeight) nodo.dataset.espera = '';
  observador.observe(nodo);
}

function moverLuz({ target, clientX, clientY, pointerType }) {
  if (pointerType !== 'mouse' || !(target instanceof Element)) return;
  const noche = target.closest('.noche');
  if (noche) {
    const { left, top } = noche.getBoundingClientRect();
    noche.style.setProperty('--luz-x', `${clientX - left}px`);
    noche.style.setProperty('--luz-y', `${clientY - top}px`);
  }
  const tarjeta = target.closest('.foco, .inclina');
  if (!tarjeta) return;
  const caja = tarjeta.getBoundingClientRect();
  const x = clientX - caja.left;
  const y = clientY - caja.top;
  tarjeta.style.setProperty('--x', `${x}px`);
  tarjeta.style.setProperty('--y', `${y}px`);
  if (reducido || !tarjeta.classList.contains('inclina')) return;
  tarjeta.style.setProperty('--giro-x', `${(0.5 - y / caja.height) * GIRO}deg`);
  tarjeta.style.setProperty('--giro-y', `${(x / caja.width - 0.5) * GIRO}deg`);
}

function soltarTarjeta({ target, relatedTarget }) {
  if (!(target instanceof Element)) return;
  const tarjeta = target.closest('.inclina');
  if (!tarjeta || tarjeta.contains(relatedTarget)) return;
  tarjeta.style.removeProperty('--giro-x');
  tarjeta.style.removeProperty('--giro-y');
}

/** Activa las entradas al bajar (`revelar`), la luz del cursor y el giro de las tarjetas. */
export function iniciarAnimaciones() {
  document.addEventListener('pointermove', moverLuz);
  document.addEventListener('pointerout', soltarTarjeta);
  if (reducido) return;
  new MutationObserver((cambios) => {
    for (const { addedNodes } of cambios) {
      for (const nodo of addedNodes) {
        if (!(nodo instanceof Element)) continue;
        if (nodo.classList.contains('revelar')) preparar(nodo);
        nodo.querySelectorAll('.revelar').forEach(preparar);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
}
