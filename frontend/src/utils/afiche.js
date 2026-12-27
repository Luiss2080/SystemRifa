import QRCode from 'qrcode';

export const TINTA = '#06302b';
export const VERDE = '#10b981';
export const AMBAR = '#f59e0b';
export const PETROLEO = '#0f766e';
const FUENTE = '"Plus Jakarta Sans", Inter, sans-serif';

/** Medidas en puntos de dibujo; `escala` da los píxeles finales. A4 sale a 300 ppp. */
export const FORMATOS = {
  cuadrado: { texto: 'Cuadrado', uso: 'Publicación', ancho: 1080, alto: 1080, escala: 1 },
  historia: { texto: 'Historia', uso: 'Estado o historia', ancho: 1080, alto: 1920, escala: 1 },
  a4: { texto: 'Hoja A4', uso: 'Para imprimir', ancho: 1240, alto: 1754, escala: 2 },
};

export const ESTILOS = {
  noche: { texto: 'Noche', fondo: TINTA, letra: '#ffffff', fuerte: AMBAR, disco: AMBAR, dibujo: TINTA, formas: [PETROLEO, VERDE, AMBAR], muestra: 'bg-tinta' },
  sol: { texto: 'Sol', fondo: AMBAR, letra: TINTA, fuerte: TINTA, disco: '#ffffff', dibujo: PETROLEO, formas: ['#fbbf24', VERDE, PETROLEO], muestra: 'bg-ambar' },
  brote: { texto: 'Brote', fondo: VERDE, letra: TINTA, fuerte: TINTA, disco: '#ffffff', dibujo: PETROLEO, formas: ['#34d399', AMBAR, PETROLEO], muestra: 'bg-verde' },
};

export const letra = (ctx, tamano, peso = 800) => {
  ctx.font = `${peso} ${tamano}px ${FUENTE}`;
};

export function bloque(ctx, color, x, y, ancho, alto, radio) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, ancho, alto, radio);
  ctx.fill();
}

export function disco(ctx, color, x, y, radio) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radio, 0, Math.PI * 2);
  ctx.fill();
}

function partir(ctx, texto, ancho) {
  const lineas = [''];
  for (const palabra of texto.split(/\s+/)) {
    const actual = lineas.at(-1);
    const unida = actual ? `${actual} ${palabra}` : palabra;
    if (actual && ctx.measureText(unida).width > ancho) lineas.push(palabra);
    else lineas[lineas.length - 1] = unida;
  }
  return lineas;
}

/** Tamaño más grande con el que el texto cabe en `ancho` y en `maximo` líneas. */
export function ajustar(ctx, texto, { ancho, desde, hasta, maximo }) {
  for (let tamano = desde; ; tamano -= 4) {
    letra(ctx, tamano);
    const lineas = partir(ctx, texto, ancho);
    const cabe = lineas.length <= maximo && lineas.every((l) => ctx.measureText(l).width <= ancho);
    if (cabe || tamano <= hasta) return { tamano, lineas: lineas.slice(0, maximo) };
  }
}

function fondo(ctx, { ancho, alto }, estilo) {
  const [suave, vivo, contraste] = estilo.formas;
  ctx.fillStyle = estilo.fondo;
  ctx.fillRect(0, 0, ancho, alto);
  disco(ctx, suave, ancho * 0.96, alto * 0.1, ancho * 0.36);
  disco(ctx, suave, 0, alto * 0.72, ancho * 0.24);
  [
    [0.93, 0.44, 0.022, vivo],
    [0.06, 0.3, 0.018, contraste],
    [0.62, 0.05, 0.014, contraste],
    [0.95, 0.63, 0.012, contraste],
    [0.05, 0.52, 0.012, vivo],
  ]
    // En el cuadrado, los puntos de los lados quedarían sobre el texto y el premio.
    .filter(([x, y]) => alto > ancho || (x > 0.5 && y !== 0.44))
    .forEach(([x, y, r, color]) => disco(ctx, color, ancho * x, alto * y, ancho * r));
  const tercio = ancho / 3;
  [VERDE, AMBAR, PETROLEO].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(tercio * i, alto - 18, tercio, 18);
  });
}

export function marca(ctx, x, y, estilo, causa, ancho) {
  bloque(ctx, '#ffffff', x, y, 84, 84, 24);
  ctx.save();
  ctx.translate(x + 10, y + 10);
  ctx.fillStyle = PETROLEO;
  ctx.fill(new Path2D('M10 14h44a5 5 0 0 1 5 5v6a7 7 0 0 0 0 14v6a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5v-6a7 7 0 0 0 0-14v-6a5 5 0 0 1 5-5z'));
  ctx.fillStyle = AMBAR;
  ctx.fill(new Path2D('M32 45s-12-7.400-12-15.400a6.600 6.600 0 0 1 12-3.700 6.600 6.600 0 0 1 12 3.700C44 37.600 32 45 32 45z'));
  ctx.restore();
  ctx.fillStyle = estilo.letra;
  letra(ctx, 36);
  ctx.fillText('Rifas Solidarias', x + 104, y + 38);
  letra(ctx, 25, 600);
  let linea = causa ? `A favor de ${causa}` : 'Rifa solidaria';
  while (ctx.measureText(linea).width > ancho - 104 && linea.length > 4) linea = `${linea.slice(0, -2)}…`;
  ctx.fillText(linea, x + 104, y + 74);
}

function dibujarPremio(ctx, imagen, estilo, x, y, radio) {
  ctx.save();
  ctx.strokeStyle = estilo.fuerte;
  ctx.lineWidth = radio * 0.035;
  ctx.setLineDash([radio * 0.12, radio * 0.09]);
  ctx.beginPath();
  ctx.arc(x, y, radio * 1.12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  disco(ctx, estilo.disco, x, y, radio);
  const lado = radio * 1.15;
  ctx.drawImage(imagen, x - lado / 2, y - lado / 2, lado, lado);
}

function textoPremio(ctx, { principal, otros }, estilo, { x, y, ancho, desde, centrado }) {
  ctx.textAlign = centrado ? 'center' : 'left';
  const { tamano, lineas } = ajustar(ctx, principal.toUpperCase(), { ancho, desde, hasta: 40, maximo: 3 });
  ctx.fillStyle = estilo.letra;
  letra(ctx, 38, 700);
  ctx.fillText('Participa y gana', x, y);
  ctx.fillStyle = estilo.fuerte;
  letra(ctx, tamano);
  lineas.forEach((linea, i) => ctx.fillText(linea, x, y + 24 + tamano * (0.95 + i * 1.04)));
  let fin = y + 24 + tamano * (0.95 + (lineas.length - 1) * 1.04);
  if (otros.length > 0) {
    ctx.fillStyle = estilo.letra;
    letra(ctx, 30, 600);
    partir(ctx, `Y también: ${otros.join(', ')}`, ancho)
      .slice(0, 2)
      .forEach((linea, i) => ctx.fillText(linea, x, fin + 56 + i * 38));
    fin += 94;
  }
  ctx.textAlign = 'left';
  return fin;
}

function pie(ctx, datos, qr, { x, y, ancho, alto }) {
  bloque(ctx, '#ffffff', x, y, ancho, alto, 44);
  const lado = alto - 56;
  ctx.drawImage(qr, x + ancho - lado - 28, y + 28, lado, lado);
  const util = ancho - lado - 100;
  const linea = y + alto / 2;
  ctx.fillStyle = TINTA;
  letra(ctx, 28, 700);
  ctx.fillText('Cada número', x + 40, linea - 72);
  const { tamano } = ajustar(ctx, datos.precio, { ancho: util, desde: 92, hasta: 40, maximo: 1 });
  ctx.fillStyle = PETROLEO;
  letra(ctx, tamano);
  ctx.fillText(datos.precio, x + 40, linea + 18);
  ctx.fillStyle = TINTA;
  letra(ctx, 28, 700);
  ctx.fillText(datos.fecha, x + 40, linea + 66);
  letra(ctx, 23, 600);
  ctx.fillText('Escanea y elige tu número', x + 40, linea + 104);
}

function cargarImagen(origen) {
  return new Promise((listo, falla) => {
    const imagen = new Image();
    imagen.onload = () => listo(imagen);
    imagen.onerror = falla;
    imagen.src = origen;
  });
}

export function iconoComoImagen(svg, color) {
  const copia = svg.cloneNode(true);
  copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copia.setAttribute('width', '600');
  copia.setAttribute('height', '600');
  copia.setAttribute('stroke', color);
  return cargarImagen(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(copia.outerHTML)}`);
}

/**
 * Dibuja el afiche de una rifa en `lienzo`.
 * `datos` es `{ principal, otros, precio, fecha, causa, enlace }` e `icono` el SVG del premio.
 */
export async function dibujarAfiche(lienzo, { formato, estilo: nombre, datos, icono }) {
  const medidas = FORMATOS[formato];
  const estilo = ESTILOS[nombre];
  const { ancho, alto, escala } = medidas;
  const qr = document.createElement('canvas');
  const [imagen] = await Promise.all([
    iconoComoImagen(icono, estilo.dibujo),
    QRCode.toCanvas(qr, datos.enlace, { width: 900, margin: 1, color: { dark: TINTA, light: '#ffffff' } }),
    ...[600, 700, 800].map((peso) => document.fonts.load(`${peso} 40px "Plus Jakarta Sans"`)),
  ]);

  lienzo.width = ancho * escala;
  lienzo.height = alto * escala;
  const ctx = lienzo.getContext('2d');
  ctx.scale(escala, escala);
  const margen = formato === 'historia' ? 84 : 70;
  const arriba = formato === 'historia' ? 170 : margen;
  const altoPie = formato === 'cuadrado' ? 290 : 350;
  const yPie = alto - altoPie - (formato === 'historia' ? 210 : margen + 6);

  fondo(ctx, medidas, estilo);
  marca(ctx, margen, arriba, estilo, datos.causa, ancho - margen * 2);
  if (formato === 'cuadrado') {
    dibujarPremio(ctx, imagen, estilo, ancho - margen - 190, 420, 170);
    textoPremio(ctx, datos, estilo, { x: margen, y: 290, ancho: 530, desde: 96 });
  } else {
    const radio = 235;
    const centro = arriba + 84 + 60 + radio * 1.12;
    dibujarPremio(ctx, imagen, estilo, ancho / 2, centro, radio);
    textoPremio(ctx, datos, estilo, {
      x: ancho / 2,
      y: centro + radio * 1.12 + 90,
      ancho: ancho - margen * 2,
      desde: 128,
      centrado: true,
    });
  }
  pie(ctx, datos, qr, { x: margen, y: yPie, ancho: ancho - margen * 2, alto: altoPie });
}

/** Abre la impresión del navegador con el afiche a página completa. */
export function imprimirAfiche(lienzo) {
  const marco = document.createElement('iframe');
  marco.className = 'fixed size-0 border-0';
  marco.srcdoc = `<style>@page{size:A4;margin:0}body{margin:0;height:100vh;display:flex;align-items:center;justify-content:center}img{max-width:100%;max-height:100vh}</style><img src="${lienzo.toDataURL('image/png')}">`;
  marco.onload = () => {
    marco.contentWindow.onafterprint = () => marco.remove();
    marco.contentWindow.print();
  };
  document.body.append(marco);
}
