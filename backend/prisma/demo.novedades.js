import { existsSync, readFileSync } from 'node:fs';

const FOTOS = new URL('../../frontend/public/fotos/', import.meta.url);
const DIA = 24 * 60 * 60 * 1000;

const AVISO = '\n\nContenido de ejemplo para mostrar cómo se ve esta sección. No describe un hecho real.';

/** `causa` es el nombre exacto de la causa demo; `foto`, un archivo de `frontend/public/fotos`. */
const NOVEDADES = [
  {
    causa: 'Albergue Patitas Felices',
    tipo: 'ENTREGA',
    dias: 1,
    foto: 'animales',
    montoUsado: '60.00',
    titulo: 'Ejemplo: entrega de alimento al albergue',
    contenido:
      'Aquí se cuenta qué se compró, para cuántos animales alcanza y quién lo recibió. La foto muestra la entrega y el monto dice cuánto se usó.'
  },
  {
    causa: 'Salud Comunitaria Santa Cruz',
    tipo: 'AVANCE',
    dias: 3,
    foto: 'salud',
    montoUsado: '320.00',
    titulo: 'Ejemplo: compra de insumos para la brigada',
    contenido:
      'Un avance explica lo que ya se hizo y lo que falta. Puede incluir la lista de insumos, la fecha de la próxima jornada y el barrio que se visitará.'
  },
  {
    causa: 'Comedor Infantil Esperanza',
    tipo: 'AGRADECIMIENTO',
    dias: 5,
    foto: 'alimento',
    titulo: 'Ejemplo: gracias por llenar la despensa',
    contenido:
      'Un agradecimiento cierra el círculo: cuenta qué cambió gracias a quienes compraron números y lo que viene después.'
  },
  {
    causa: 'Becas Tech y Robótica Juvenil',
    tipo: 'ENTREGA',
    dias: 8,
    foto: 'educacion',
    montoUsado: '210.00',
    titulo: 'Ejemplo: materiales para el aula de robótica',
    contenido:
      'La novedad detalla los materiales entregados y el curso que los usará. Conviene mostrar los materiales o el lugar, sin rostros de menores.'
  },
  {
    causa: 'Hogar Abuelos del Oriente',
    tipo: 'AVANCE',
    dias: 11,
    foto: 'hogar',
    montoUsado: '150.00',
    titulo: 'Ejemplo: arreglos en las habitaciones',
    contenido:
      'Se describe qué habitaciones se arreglaron y cuánto costó cada parte. Así cualquiera puede comparar lo recaudado con lo usado.'
  },
  {
    causa: 'Reforestación Chiquitanía Viva',
    tipo: 'ANUNCIO',
    dias: 14,
    titulo: 'Ejemplo: jornada de plantación',
    contenido:
      'Un anuncio adelanta una actividad: fecha, punto de encuentro, qué llevar y cómo inscribirse para ayudar.'
  }
];

function leerFoto(nombre) {
  const archivo = nombre && new URL(`${nombre}.webp`, FOTOS);
  if (!archivo || !existsSync(archivo)) return null;
  return `data:image/webp;base64,${readFileSync(archivo).toString('base64')}`;
}

/** Crea las novedades de ejemplo que falten. Se reconocen por su título. */
export async function sembrarNovedades(prisma, autorId) {
  for (const { causa, dias, foto, contenido, ...datos } of NOVEDADES) {
    const [destino, existente] = await Promise.all([
      prisma.causaSolidaria.findFirst({ where: { nombre: causa } }),
      prisma.novedad.findFirst({ where: { titulo: datos.titulo }, select: { novedadId: true } })
    ]);
    if (!destino || existente) continue;
    await prisma.novedad.create({
      data: {
        ...datos,
        autorId,
        causaId: destino.causaId,
        contenido: contenido + AVISO,
        imagen: leerFoto(foto),
        creadoEn: new Date(Date.now() - dias * DIA)
      },
      select: { novedadId: true }
    });
  }
}
