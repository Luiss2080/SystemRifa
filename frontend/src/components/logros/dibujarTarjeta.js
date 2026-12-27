const LADO = 1080;
const TINTA = '#06302b';
const AMBAR = '#f59e0b';
const VERDE = '#10b981';
const PETROLEO = '#0f766e';
const CORAZON =
  'M26 38.8S18.5 34.2 18.5 29.2C18.5 26.8 20.3 25 22.6 25 24.1 25 25.3 25.8 26 27 26.7 25.8 27.9 25 29.4 25 31.7 25 33.5 26.8 33.5 29.2 33.5 34.2 26 38.8 26 38.8Z';
const BOLETO =
  'M16 17H48A5 5 0 0 1 53 22V27.5A4.5 4.5 0 0 0 53 36.5V42A5 5 0 0 1 48 47H16A5 5 0 0 1 11 42V36.5A4.5 4.5 0 0 0 11 27.5V22A5 5 0 0 1 16 17Z';

const letra = (peso, px) => `${peso} ${px}px "Plus Jakarta Sans", Inter, sans-serif`;

function boleto(ctx, x, y, escala, giro, color, corazon) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((giro * Math.PI) / 180);
  ctx.scale(escala, escala);
  ctx.translate(-32, -32);
  ctx.fillStyle = color;
  ctx.fill(new Path2D(BOLETO));
  if (corazon) {
    ctx.translate(6, 0);
    ctx.fillStyle = corazon;
    ctx.fill(new Path2D(CORAZON));
  }
  ctx.restore();
}

/** Reduce la letra hasta que el texto entre en `ancho`. */
function textoAjustado(ctx, texto, x, y, ancho, px) {
  let medida = px;
  do {
    ctx.font = letra(800, medida);
    medida -= 4;
  } while (ctx.measureText(texto).width > ancho && medida > 24);
  ctx.fillText(texto, x, y);
}

/** Dibuja la tarjeta para compartir. De la persona solo aparece su alias. */
export async function dibujarTarjeta(lienzo, { alias, nivel, conseguidos, total, cifras }) {
  await Promise.allSettled([
    document.fonts.load(letra(800, 90)),
    document.fonts.load(letra(700, 34)),
  ]);
  lienzo.width = LADO;
  lienzo.height = LADO;
  const ctx = lienzo.getContext('2d');
  const centro = LADO / 2;

  const fondo = ctx.createLinearGradient(0, 0, LADO, LADO);
  fondo.addColorStop(0, PETROLEO);
  fondo.addColorStop(0.55, TINTA);
  fondo.addColorStop(1, '#0b4a3a');
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, LADO, LADO);
  boleto(ctx, 120, 170, 7, -20, 'rgb(16 185 129 / 0.22)');
  boleto(ctx, 980, 330, 8, 18, 'rgb(245 158 11 / 0.2)');
  boleto(ctx, 90, 760, 6, 14, 'rgb(245 158 11 / 0.14)');

  ctx.textAlign = 'center';
  boleto(ctx, centro, 165, 4.6, -8, '#ffffff', VERDE);
  ctx.fillStyle = AMBAR;
  ctx.font = letra(800, 34);
  ctx.fillText('NIVEL SOLIDARIO', centro, 345);
  ctx.fillStyle = '#ffffff';
  textoAjustado(ctx, nivel.toUpperCase(), centro, 465, 900, 132);

  ctx.fillStyle = AMBAR;
  ctx.beginPath();
  ctx.roundRect(190, 515, 700, 92, 46);
  ctx.fill();
  ctx.fillStyle = TINTA;
  textoAjustado(ctx, `@${alias}`, centro, 577, 620, 48);

  ctx.fillStyle = '#ffffff';
  ctx.font = letra(700, 34);
  ctx.fillText(`${conseguidos} de ${total} insignias conseguidas`, centro, 672);

  const colores = [
    [VERDE, TINTA],
    [AMBAR, TINTA],
    ['#ffffff', TINTA],
  ];
  cifras.forEach(({ valor, texto }, i) => {
    const x = 90 + i * 310;
    const [caja, tinta] = colores[i];
    ctx.fillStyle = caja;
    ctx.beginPath();
    ctx.roundRect(x, 725, 280, 190, 36);
    ctx.fill();
    ctx.fillStyle = tinta;
    textoAjustado(ctx, String(valor), x + 140, 825, 240, 84);
    ctx.font = letra(700, 28);
    ctx.fillText(texto, x + 140, 880);
  });

  ctx.fillStyle = '#ffffff';
  ctx.font = letra(800, 38);
  ctx.fillText('Rifas Solidarias', centro, 1000);
  [VERDE, AMBAR, PETROLEO].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect((LADO / 3) * i, LADO - 18, LADO / 3 + 1, 18);
  });
}
