import { Cookie, Gavel, PackageCheck, ShieldCheck } from 'lucide-react';

/**
 * Textos legales. Describen solo lo que el sistema hace hoy. `porDefinir` lista lo que falta
 * decidir, para que nadie lo tome como una regla vigente.
 */
export const LEGALES = {
  privacidad: {
    titulo: 'Política de privacidad',
    resumen: 'Qué datos guardamos y quién los ve.',
    icono: ShieldCheck,
    acento: 'acento-verde',
    apartados: [
      {
        titulo: 'Los datos que nos das',
        puntos: [
          'Al crear tu cuenta guardamos tu nombre, apellidos, alias, correo y, si lo escribes, tu teléfono.',
          'Tu contraseña no se guarda tal cual, sino como una huella que nadie del equipo puede leer.',
          'De cada pago guardamos el monto, el método y la referencia que registras. No pedimos datos de tu tarjeta.',
        ],
      },
      {
        titulo: 'Para qué los usamos',
        puntos: [
          'Para reservar tus números, verificar tus pagos y avisarte del resultado de los sorteos.',
          'Las acciones importantes del equipo quedan en un registro interno de auditoría.',
        ],
      },
      {
        titulo: 'Lo que se ve en público',
        puntos: [
          'En los resultados solo aparecen el alias y las iniciales de quien gana.',
          'En «Verificar un boleto» se ve el estado del número, nunca de quién es.',
          'Tu correo, tu teléfono y tu nombre completo no se publican.',
        ],
      },
    ],
    porDefinir: ['Cuánto tiempo se conservan los datos de una cuenta cerrada.', 'El trámite para pedir una copia o el borrado de tus datos.'],
  },
  terminos: {
    titulo: 'Términos de servicio',
    resumen: 'Reglas de reserva, pago y sorteo.',
    icono: Gavel,
    acento: 'acento-ambar',
    apartados: [
      {
        titulo: 'Reservas',
        puntos: [
          'Cada reserva bloquea tus números por 15 minutos, mientras registras el pago.',
          'Puedes reservar hasta 10 números a la vez.',
          'Si el tiempo termina sin un pago registrado, los números vuelven a quedar libres.',
        ],
      },
      {
        titulo: 'Pagos',
        puntos: [
          'Administración revisa cada pago y lo confirma o lo rechaza con un motivo.',
          'Solo participan en el sorteo los números con pago confirmado.',
        ],
      },
      {
        titulo: 'Sorteos',
        puntos: [
          'El sistema elige los números ganadores al azar, con un generador criptográfico.',
          'Un mismo número no puede ganar dos premios de la misma rifa.',
          'La fecha de cierre puede extenderse. El cambio queda registrado.',
        ],
      },
      {
        titulo: 'Campañas',
        puntos: ['Toda rifa pasa por una revisión de administración antes de publicarse.'],
      },
    ],
    porDefinir: ['La política de devoluciones cuando una rifa se cancela.', 'La edad mínima para participar y los permisos que exija la autoridad competente.'],
  },
  premios: {
    titulo: 'Entrega de premios',
    resumen: 'Qué pasa después de ganar.',
    icono: PackageCheck,
    acento: 'acento-petroleo',
    apartados: [
      {
        titulo: 'Aviso y entrega',
        puntos: [
          'Si ganas, recibes un aviso en tu cuenta y el resultado se publica en la web.',
          'Quien organiza la rifa coordina contigo la entrega.',
          'Cuando la entrega se registra, el resultado público marca el premio como entregado.',
        ],
      },
      {
        titulo: 'Si algo no cuadra',
        puntos: ['Escríbenos desde la página de contacto con el nombre de la rifa y tu número.'],
      },
    ],
    porDefinir: ['El plazo máximo para reclamar un premio.', 'Quién paga el envío cuando la persona que gana vive en otra ciudad.'],
  },
  cookies: {
    titulo: 'Cookies y almacenamiento',
    resumen: 'Solo lo necesario para que la web funcione.',
    icono: Cookie,
    acento: 'acento-verde',
    apartados: [
      {
        titulo: 'Lo que guarda tu navegador',
        puntos: [
          'Un dato de sesión, para que no tengas que ingresar cada vez.',
          'Los números que elegiste y todavía no reservaste.',
          'Tus preferencias de pantalla, como el menú plegado o los avisos que ya cerraste.',
        ],
      },
      {
        titulo: 'Lo que no usamos',
        puntos: ['No usamos cookies publicitarias ni rastreadores de terceros.'],
      },
    ],
    porDefinir: [],
  },
};
