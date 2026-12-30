// Datos de EJEMPLO con contexto de Santa Cruz de la Sierra (Bolivia).
// Personas, fundaciones, cuentas y teléfonos son ficticios; no representan a nadie real.
export const NOMBRES = ['Carlos', 'Lucía', 'Ana', 'Luis', 'María', 'Diego', 'Rosario', 'Jhonny', 'Marcela', 'Edson', 'Daniela', 'Rodrigo', 'Fabiola', 'Mauricio', 'Karen', 'Limbert', 'Paola', 'Ronald', 'Yesenia', 'Gonzalo', 'Noelia', 'Álvaro', 'Ximena', 'Wilson'];
export const APELLIDOS = ['Mendoza', 'Salvatierra', 'Rojas', 'Pérez', 'Fernández', 'Vargas', 'Justiniano', 'Suárez', 'Cuéllar', 'Parada', 'Roca', 'Egüez', 'Molina', 'Chávez', 'Paz', 'Soliz', 'Aguilera', 'Flores', 'Gutiérrez', 'Peña'];
export const BARRIOS = ['Equipetrol', 'Plan 3000', 'Urubó', 'Sirari', 'Villa 1.º de Mayo', 'Av. Banzer', '2.º anillo', '3.er anillo', 'Cambódromo', 'Los Pozos'];

export const ORGANIZADORES = [
  { alias: 'FundAlasdelOriente', nombres: 'Rosario', apellidos: 'Justiniano' },
  { alias: 'ComiteVilla1deMayo', nombres: 'Jhonny', apellidos: 'Cuéllar' },
  { alias: 'ClubUrubo', nombres: 'Marcela', apellidos: 'Parada' }
];

export const CAUSAS = [
  { nombre: 'Comedor Infantil Plan 3000', meta: '18000.00', descripcion: 'Almuerzos calientes para niños de familias del Plan 3000: compra de víveres y gas. Dato de ejemplo.' },
  { nombre: 'Aulas Digitales Villa 1.º de Mayo', meta: '24000.00', descripcion: 'Computadoras y conexión para un colegio de barrio en Villa 1.º de Mayo. Dato de ejemplo.' },
  { nombre: 'Hogar de Ancianos Los Pozos', meta: '15000.00', descripcion: 'Camas ortopédicas, medicinas y fisioterapia para adultos mayores. Dato de ejemplo.' },
  { nombre: 'Brigada Médica del Cambódromo', meta: '12000.00', descripcion: 'Campañas de salud gratuitas con ecografías y vacunas en el Cambódromo. Dato de ejemplo.' },
  { nombre: 'Rescate Animal del 3.er Anillo', meta: '9000.00', descripcion: 'Alimento, vacunas y esterilizaciones de perros y gatos rescatados. Dato de ejemplo.' },
  { nombre: 'Reforestación del Urubó', meta: '11000.00', descripcion: 'Plantines de tajibo, toborochi y ochoó en áreas verdes del Urubó. Dato de ejemplo.' },
  { nombre: 'Útiles Escolares Sirari', meta: '7000.00', descripcion: 'Mochilas, cuadernos y uniformes para escolares del barrio Sirari. Dato de ejemplo.' },
  { nombre: 'Deporte Juvenil Equipetrol', meta: '10000.00', descripcion: 'Equipamiento de fútbol sala y básquet para escuelas deportivas. Dato de ejemplo.' }
];

// precio en Bs; premios con valor en Bs. El campo causa indexa CAUSAS.
export const RIFAS = [
  { nombre: 'Rifa Pro Comedor Plan 3000', causa: 0, org: 0, precio: 20, tickets: 150, dias: [-6, 20], estado: 'ACTIVA', vendidos: 54,
    premios: [['Moto 110 cc', 'Moto de ejemplo, sin placa.', 14500], ['Canasta navideña cruceña', 'Víveres y panetón.', 600]] },
  { nombre: 'Rifa Aulas Digitales', causa: 1, org: 1, precio: 30, tickets: 120, dias: [-3, 25], estado: 'ACTIVA', vendidos: 37,
    premios: [['Laptop 15 pulgadas', '16 GB de RAM, 512 GB SSD.', 5200], ['Tablet 11 pulgadas', '128 GB.', 1800]] },
  { nombre: 'Gran Sorteo Hogar Los Pozos', causa: 2, org: 0, precio: 25, tickets: 100, dias: [-10, 12], estado: 'ACTIVA', vendidos: 71,
    premios: [['Televisor 55" 4K', 'Smart TV de ejemplo.', 4300], ['Cocina a gas 4 hornallas', 'Nueva con garantía.', 1700]] },
  { nombre: 'Rifa Salud en el Cambódromo', causa: 3, org: 2, precio: 15, tickets: 200, dias: [-2, 30], estado: 'ACTIVA', vendidos: 26,
    premios: [['Bicicleta aro 29', 'Cuadro de aluminio.', 2400], ['Chequeo médico familiar', 'Paquete de ejemplo.', 900]] },
  { nombre: 'Rifa Patitas del 3.er Anillo', causa: 4, org: 2, precio: 10, tickets: 100, dias: [-5, 9], estado: 'EXTENDIDA', vendidos: 62,
    premios: [['Freidora de aire 6 L', 'Digital.', 650], ['Licuadora industrial', 'Acero inoxidable.', 520]] },
  { nombre: 'Rifa Verde Urubó', causa: 5, org: 1, precio: 20, tickets: 80, dias: [-1, 28], estado: 'ACTIVA', vendidos: 12,
    premios: [['Fin de semana en cabaña', 'Dos noches para cuatro personas, de ejemplo.', 2800]] },
  { nombre: 'Rifa Útiles Sirari (finalizada)', causa: 6, org: 0, precio: 10, tickets: 60, dias: [-30, -5], estado: 'FINALIZADA', vendidos: 60, sorteo: true,
    premios: [['Mochila escolar premium', 'Con kit completo.', 350]] },
  { nombre: 'Rifa Deportiva Equipetrol (finalizada)', causa: 7, org: 2, precio: 15, tickets: 80, dias: [-40, -8], estado: 'FINALIZADA', vendidos: 80, sorteo: true,
    premios: [['Balón y uniforme completo', 'Para un equipo de 10.', 1200], ['Zapatillas deportivas', 'Talla a elección.', 480]] }
];

export const MENSAJES = [
  '¡Ánimo! Cada número ayuda a que más familias del barrio tengan una mano amiga.',
  'Compré mis números pensando en los niños. ¡Mucha fuerza!',
  'Qué bueno ver iniciativas así en nuestra ciudad.',
  'Gracias por transparentar el uso del dinero. Seguiremos apoyando.',
  'Desde Santa Cruz con cariño. ¡Adelante!'
];
