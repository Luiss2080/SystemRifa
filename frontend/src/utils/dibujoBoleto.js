import QRCode from 'qrcode';
import { ajustar, AMBAR, bloque, disco, iconoComoImagen, letra, marca, PETROLEO, TINTA, VERDE } from './afiche.js';

const ANCHO = 1200;
const ALTO = 560;
const CORTE = 830;
const MUESCA = 26;
const ESCALA = 2;

const SELLOS = {
  confirmado: { texto: 'PAGADO', color: VERDE, letra: TINTA },
  verificando: { texto: 'EN VERIFICACIÓN', color: AMBAR, letra: TINTA },
  reservado: { texto: 'RESERVADO', color: '#ffffff', letra: TINTA },
};

/** Borra medios círculos en los bordes para que parezca un boleto troquelado. */
function troquelar(ctx) {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  disco(ctx, '#000', CORTE, 0, MUESCA);
  disco(ctx, '#000', CORTE, ALTO, MUESCA);
  for (let y = 40; y < ALTO; y += 40) {
    disco(ctx, '#000', 0, y, 9);
    disco(ctx, '#000', ANCHO, y, 9);
  }
  ctx.restore();
}

function cuerpo(ctx, datos, icono) {
  const tono = ctx.createLinearGradient(0, 0, CORTE, ALTO);
  tono.addColorStop(0, TINTA);
  tono.addColorStop(1, PETROLEO);
  ctx.fillStyle = tono;
  ctx.fillRect(0, 0, CORTE, ALTO);
  disco(ctx, 'rgb(255 255 255 / 0.07)', 700, 470, 230);
  ctx.globalAlpha = 0.9;
  ctx.drawImage(icono, 560, 300, 220, 220);
  ctx.globalAlpha = 1;

  marca(ctx, 48, 44, { letra: '#ffffff' }, datos.causa, 480);
  const sello = SELLOS[datos.situacion];
  letra(ctx, 24);
  const largo = ctx.measureText(sello.texto).width + 44;
  bloque(ctx, sello.color, CORTE - largo - 44, 58, largo, 52, 26);
  ctx.fillStyle = sello.letra;
  ctx.fillText(sello.texto, CORTE - largo - 22, 93);

  const { tamano, lineas } = ajustar(ctx, datos.premio.toUpperCase(), {
    ancho: 690,
    desde: 72,
    hasta: 36,
    maximo: 2,
  });
  ctx.fillStyle = AMBAR;
  lineas.forEach((linea, i) => ctx.fillText(linea, 48, 180 + tamano * (0.9 + i * 1.05)));

  ctx.fillStyle = '#ffffff';
  const nombre = ajustar(ctx, datos.rifa, { ancho: 500, desde: 32, hasta: 26, maximo: 2 });
  nombre.lineas.forEach((linea, i) => ctx.fillText(linea, 48, 388 + i * (nombre.tamano + 6)));
  letra(ctx, 26, 600);
  ctx.fillText(`De @${datos.alias} · ${datos.precio}`, 48, 466);
  ctx.fillText(`Cierra: ${datos.fecha}`, 48, 504);
}

function talon(ctx, datos, qr) {
  ctx.fillStyle = AMBAR;
  ctx.fillRect(CORTE, 0, ANCHO - CORTE, ALTO);
  const centro = CORTE + (ANCHO - CORTE) / 2;
  ctx.fillStyle = TINTA;
  ctx.textAlign = 'center';
  letra(ctx, 26);
  ctx.fillText('BOLETO N.º', centro, 66);
  letra(ctx, 128);
  ctx.fillText(datos.numero, centro, 186);
  bloque(ctx, '#ffffff', centro - 128, 214, 256, 256, 24);
  ctx.drawImage(qr, centro - 116, 226, 232, 232);
  ctx.fillStyle = TINTA;
  letra(ctx, 24, 700);
  ctx.fillText('Escanea y verifica', centro, 510);
  ctx.textAlign = 'left';

  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  ctx.moveTo(CORTE, MUESCA + 8);
  ctx.lineTo(CORTE, ALTO - MUESCA);
  ctx.stroke();
  ctx.restore();
}

/**
 * Dibuja un boleto en `lienzo`. `datos` es
 * `{ numero, premio, rifa, causa, alias, precio, fecha, situacion, enlace }` e `icono` el SVG del premio.
 */
export async function dibujarBoleto(lienzo, datos, icono) {
  const qr = document.createElement('canvas');
  const [imagen] = await Promise.all([
    iconoComoImagen(icono, AMBAR),
    QRCode.toCanvas(qr, datos.enlace, { width: 464, margin: 0, color: { dark: TINTA, light: '#ffffff' } }),
    ...[600, 700, 800].map((peso) => document.fonts.load(`${peso} 40px "Plus Jakarta Sans"`)),
  ]);
  lienzo.width = ANCHO * ESCALA;
  lienzo.height = ALTO * ESCALA;
  const ctx = lienzo.getContext('2d');
  ctx.scale(ESCALA, ESCALA);
  ctx.beginPath();
  ctx.roundRect(0, 0, ANCHO, ALTO, 40);
  ctx.clip();
  cuerpo(ctx, datos, imagen);
  talon(ctx, datos, qr);
  troquelar(ctx);
}
