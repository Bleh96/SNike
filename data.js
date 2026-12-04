/* data.js — Datos de la Súper App Nike
   Prototipo académico (Consumidor Digital, EBC). Todos los datos son simulados. */

const SIZES_SHOE = ['23.0','23.5','24.0','24.5','25.0','25.5','26.0','26.5','27.0','27.5','28.0','28.5','29.0'];
const SIZES_APPAREL = ['XS', 'S', 'M', 'L', 'XL'];

const PRODUCTS = [
  { id: 'peg41', name: 'Pegasus 41', cat: 'Calzado', sub: 'Running', type: 'shoe', price: 2999, co2: 9.2,
    colors: [['#e9e9e9', '#d0ff3a', '#f4f4f4'], ['#1c1c1c', '#d0ff3a', '#f4f4f4'], ['#3b6cff', '#e9e9e9', '#f4f4f4']],
    desc: 'Amortiguación reactiva para tus rodadas diarias. Buena opción con clima húmedo.' },
  { id: 'vom18', name: 'Vomero 18', cat: 'Calzado', sub: 'Running', type: 'shoe', price: 3299, co2: 10.4,
    colors: [['#f2f2f2', '#ff6b35', '#f4f4f4'], ['#262626', '#d0ff3a', '#e9e9e9'], ['#7a5cff', '#f2f2f2', '#f4f4f4']],
    desc: 'Máxima amortiguación para distancias largas. Se adapta a tu pisada y a tu meta de 10K.' },
  { id: 'met9', name: 'Metcon 9', cat: 'Calzado', sub: 'Entrenamiento', type: 'shoe', price: 2799, co2: 8.1,
    colors: [['#2a2a2a', '#d0ff3a', '#d9d9d9'], ['#e9e9e9', '#222', '#d9d9d9']],
    desc: 'Estabilidad para sentadillas, peso muerto y circuitos. Pensado para días de pierna.' },
  { id: 'af1', name: 'Air Force 1 ’07', cat: 'Calzado', sub: 'Estilo de vida', type: 'shoe', price: 2699, co2: 11.3,
    colors: [['#fafafa', '#e5e5e5', '#fafafa'], ['#121212', '#2c2c2c', '#e9e9e9']],
    desc: 'El clásico de siempre, para combinar con todo fuera del gimnasio.' },
  { id: 'rev7', name: 'Revolution 7', cat: 'Calzado', sub: 'Running', type: 'shoe', price: 1399, co2: 6.8,
    colors: [['#d5d5d5', '#3b6cff', '#f0f0f0'], ['#222', '#ff6b35', '#f0f0f0']],
    desc: 'Ligero y accesible para empezar a correr. Hecho con materiales reciclados.' },
  { id: 'tee', name: 'Playera Dri-FIT Run', cat: 'Ropa', sub: 'Running', type: 'tee', price: 799, co2: 3.2,
    colors: [['#d0ff3a'], ['#f2f2f2'], ['#262626']], desc: 'Tela que evapora el sudor para que entrenes seco.' },
  { id: 'short', name: 'Short Challenger 7"', cat: 'Ropa', sub: 'Running', type: 'short', price: 899, co2: 2.9,
    colors: [['#262626'], ['#3b6cff'], ['#f2f2f2']], desc: 'Ligero, con bolsillo para tu celular y forro interior.' },
  { id: 'leg', name: 'Leggings Universa', cat: 'Ropa', sub: 'Entrenamiento', type: 'leggings', price: 1199, co2: 4.1,
    colors: [['#1c1c1c'], ['#7a5cff'], ['#d0ff3a']], desc: 'Soporte medio y cintura alta que no se mueve con sentadillas.' },
  { id: 'hood', name: 'Sudadera Tech Fleece', cat: 'Ropa', sub: 'Estilo de vida', type: 'hoodie', price: 2299, co2: 7.5,
    colors: [['#3a3a3a'], ['#121212'], ['#e9e9e9']], desc: 'Calidez ligera para las mañanas frías antes de correr.' },
  { id: 'bag', name: 'Mochila Brasilia 9.5', cat: 'Accesorios', sub: 'Entrenamiento', type: 'bag', price: 999, co2: 5.2,
    colors: [['#1c1c1c'], ['#d0ff3a']], desc: 'Espacio para tus tenis, ropa y laptop de la escuela.' },
  { id: 'cap', name: 'Gorra Club', cat: 'Accesorios', sub: 'Estilo de vida', type: 'cap', price: 549, co2: 1.4,
    colors: [['#f2f2f2'], ['#262626']], desc: 'Ajustable y ligera para correr bajo el sol.' },
  { id: 'sock', name: 'Calcetas Everyday x3', cat: 'Accesorios', sub: 'Entrenamiento', type: 'socks', price: 399, co2: 1.1,
    colors: [['#f2f2f2'], ['#262626']], desc: 'Tres pares con soporte en el arco. Ya toca cambiarlas.' }
];

/* Planes de entrenamiento (puntos = avance del reto semanal) */
const PLANS = [
  { id: 'leg', name: 'Pierna', min: 35, lvl: 'Intermedio', pts: 900,
    ex: [ { n: 'Calentamiento: trote suave', d: '5 min', sec: 300 }, { n: 'Sentadilla goblet', d: '3 × 12', sec: 150 },
          { n: 'Zancadas caminando', d: '3 × 10 por pierna', sec: 150 }, { n: 'Puente de glúteo', d: '3 × 15', sec: 120 },
          { n: 'Elevación de talones', d: '3 × 20', sec: 90 }, { n: 'Estiramiento', d: '5 min', sec: 300 } ] },
  { id: 'run', name: 'Running 5K', min: 30, lvl: 'Principiante', pts: 700,
    ex: [ { n: 'Caminata de activación', d: '5 min', sec: 300 }, { n: 'Intervalos: 1 min rápido / 2 min suave', d: '6 rondas', sec: 1080 },
          { n: 'Enfriamiento', d: '5 min', sec: 300 }, { n: 'Movilidad de cadera', d: '3 min', sec: 180 } ] },
  { id: 'mob', name: 'Movilidad', min: 20, lvl: 'Todos', pts: 500,
    ex: [ { n: 'Gato-vaca', d: '10 repeticiones', sec: 60 }, { n: 'Postura del niño', d: '1 min', sec: 60 },
          { n: 'Estocada con rotación', d: '8 por lado', sec: 120 }, { n: 'Estiramiento de isquios', d: '1 min por pierna', sec: 120 } ] }
];

/* Retos. "flags" se completan con acciones reales dentro de la app. */
const CHALLENGES = [
  { id: 'toluca5k', name: 'Toluca Run 5K', desc: 'Suma 5 km esta semana. Registra tus carreras en Entrenar.', type: 'km', goal: 5, pts: 500 },
  { id: 'unaapp', name: 'Un día con una sola app', desc: 'Entrena, compra y comparte, todo hoy y todo aquí.', type: 'steps', pts: 400,
    steps: [ { k: 'trained', t: 'Completa un entrenamiento' }, { k: 'bought', t: 'Haz una compra' }, { k: 'shared', t: 'Comparte un logro' } ] },
  { id: 'outfit', name: 'Mi outfit para entrenar', desc: 'Arma tu look con el asistente, pruébalo en AR y cómpralo.', type: 'steps', pts: 350,
    steps: [ { k: 'outfitAsked', t: 'Pide un outfit al asistente' }, { k: 'arTried', t: 'Pruébalo en AR' }, { k: 'bought', t: 'Cómpralo' } ] }
];

const COMMUNITY_SEED = [
  { id: 'p1', who: 'Andrea C.', when: 'hace 2 h', text: '¡Terminé mi primer 10K! Gracias por los ánimos.', cheers: 48 },
  { id: 'p2', who: 'Toluca Run', when: 'hace 5 h', text: 'Rodada grupal 5K el sábado a las 7 am. Todos los niveles, trae agua.', cheers: 214 },
  { id: 'p3', who: 'Kenia M.', when: 'ayer', text: 'Día de pierna cumplido. Vamos por el siguiente reto.', cheers: 31 }
];

const RANKING_SEED = [
  { who: 'Andrea C.', pts: 4150 }, { who: 'Kenia M.', pts: 3880 }, { who: 'Diego R.', pts: 2940 }, { who: 'Lupita H.', pts: 2410 }
];

const PICKUP_POINTS = ['Punto de acopio Toluca Centro (simulado)', 'Punto de acopio Metepec (simulado)', 'Recolección en mi domicilio (simulado)'];

/* Texto de campaña (Entregable 2 y 3) */
const CAMPAIGN_GOAL = { descargas: 150000, activacion: 0.40 };
const CAMPAIGN_CHANNELS = [
  { id: 'Correo electrónico', short: 'Correo', color: '#7fb32a' },
  { id: 'Redes sociales', short: 'Redes', color: '#3d8fd6' },
  { id: 'Influencers', short: 'Influencers', color: '#e8793a' }
];

/* Base_Datos del Excel del Entregable 3 (36 registros: 12 semanas × 3 canales). Datos ficticios. */
const CAMPAIGN = [{"semana": 1, "canal": "Correo electrónico", "exposiciones": 75000, "alcance": 45000, "clics": 5250, "visitas": 4750, "descargas": 1500, "activados": 700, "compras": 300, "retenidos": 400}, {"semana": 2, "canal": "Correo electrónico", "exposiciones": 90000, "alcance": 54000, "clics": 6300, "visitas": 5700, "descargas": 1800, "activados": 840, "compras": 360, "retenidos": 480}, {"semana": 3, "canal": "Correo electrónico", "exposiciones": 105000, "alcance": 63000, "clics": 7350, "visitas": 6650, "descargas": 2100, "activados": 980, "compras": 420, "retenidos": 560}, {"semana": 4, "canal": "Correo electrónico", "exposiciones": 120000, "alcance": 72000, "clics": 8400, "visitas": 7600, "descargas": 2400, "activados": 1120, "compras": 480, "retenidos": 640}, {"semana": 5, "canal": "Correo electrónico", "exposiciones": 120000, "alcance": 72000, "clics": 8400, "visitas": 7600, "descargas": 2400, "activados": 1120, "compras": 480, "retenidos": 640}, {"semana": 6, "canal": "Correo electrónico", "exposiciones": 135000, "alcance": 81000, "clics": 9450, "visitas": 8550, "descargas": 2700, "activados": 1260, "compras": 540, "retenidos": 720}, {"semana": 7, "canal": "Correo electrónico", "exposiciones": 135000, "alcance": 81000, "clics": 9450, "visitas": 8550, "descargas": 2700, "activados": 1260, "compras": 540, "retenidos": 720}, {"semana": 8, "canal": "Correo electrónico", "exposiciones": 135000, "alcance": 81000, "clics": 9450, "visitas": 8550, "descargas": 2700, "activados": 1260, "compras": 540, "retenidos": 720}, {"semana": 9, "canal": "Correo electrónico", "exposiciones": 150000, "alcance": 90000, "clics": 10500, "visitas": 9500, "descargas": 3000, "activados": 1400, "compras": 600, "retenidos": 800}, {"semana": 10, "canal": "Correo electrónico", "exposiciones": 150000, "alcance": 90000, "clics": 10500, "visitas": 9500, "descargas": 3000, "activados": 1400, "compras": 600, "retenidos": 800}, {"semana": 11, "canal": "Correo electrónico", "exposiciones": 150000, "alcance": 90000, "clics": 10500, "visitas": 9500, "descargas": 3000, "activados": 1400, "compras": 600, "retenidos": 800}, {"semana": 12, "canal": "Correo electrónico", "exposiciones": 135000, "alcance": 81000, "clics": 9450, "visitas": 8550, "descargas": 2700, "activados": 1260, "compras": 540, "retenidos": 720}, {"semana": 1, "canal": "Redes sociales", "exposiciones": 400000, "alcance": 250000, "clics": 12500, "visitas": 10000, "descargas": 3500, "activados": 1400, "compras": 600, "retenidos": 800}, {"semana": 2, "canal": "Redes sociales", "exposiciones": 480000, "alcance": 300000, "clics": 15000, "visitas": 12000, "descargas": 4200, "activados": 1680, "compras": 720, "retenidos": 960}, {"semana": 3, "canal": "Redes sociales", "exposiciones": 560000, "alcance": 350000, "clics": 17500, "visitas": 14000, "descargas": 4900, "activados": 1960, "compras": 840, "retenidos": 1120}, {"semana": 4, "canal": "Redes sociales", "exposiciones": 640000, "alcance": 400000, "clics": 20000, "visitas": 16000, "descargas": 5600, "activados": 2240, "compras": 960, "retenidos": 1280}, {"semana": 5, "canal": "Redes sociales", "exposiciones": 640000, "alcance": 400000, "clics": 20000, "visitas": 16000, "descargas": 5600, "activados": 2240, "compras": 960, "retenidos": 1280}, {"semana": 6, "canal": "Redes sociales", "exposiciones": 720000, "alcance": 450000, "clics": 22500, "visitas": 18000, "descargas": 6300, "activados": 2520, "compras": 1080, "retenidos": 1440}, {"semana": 7, "canal": "Redes sociales", "exposiciones": 720000, "alcance": 450000, "clics": 22500, "visitas": 18000, "descargas": 6300, "activados": 2520, "compras": 1080, "retenidos": 1440}, {"semana": 8, "canal": "Redes sociales", "exposiciones": 720000, "alcance": 450000, "clics": 22500, "visitas": 18000, "descargas": 6300, "activados": 2520, "compras": 1080, "retenidos": 1440}, {"semana": 9, "canal": "Redes sociales", "exposiciones": 800000, "alcance": 500000, "clics": 25000, "visitas": 20000, "descargas": 7000, "activados": 2800, "compras": 1200, "retenidos": 1600}, {"semana": 10, "canal": "Redes sociales", "exposiciones": 800000, "alcance": 500000, "clics": 25000, "visitas": 20000, "descargas": 7000, "activados": 2800, "compras": 1200, "retenidos": 1600}, {"semana": 11, "canal": "Redes sociales", "exposiciones": 800000, "alcance": 500000, "clics": 25000, "visitas": 20000, "descargas": 7000, "activados": 2800, "compras": 1200, "retenidos": 1600}, {"semana": 12, "canal": "Redes sociales", "exposiciones": 720000, "alcance": 450000, "clics": 22500, "visitas": 18000, "descargas": 6300, "activados": 2520, "compras": 1080, "retenidos": 1440}, {"semana": 1, "canal": "Influencers", "exposiciones": 200000, "alcance": 125000, "clics": 10000, "visitas": 7500, "descargas": 2500, "activados": 900, "compras": 400, "retenidos": 500}, {"semana": 2, "canal": "Influencers", "exposiciones": 240000, "alcance": 150000, "clics": 12000, "visitas": 9000, "descargas": 3000, "activados": 1080, "compras": 480, "retenidos": 600}, {"semana": 3, "canal": "Influencers", "exposiciones": 280000, "alcance": 175000, "clics": 14000, "visitas": 10500, "descargas": 3500, "activados": 1260, "compras": 560, "retenidos": 700}, {"semana": 4, "canal": "Influencers", "exposiciones": 320000, "alcance": 200000, "clics": 16000, "visitas": 12000, "descargas": 4000, "activados": 1440, "compras": 640, "retenidos": 800}, {"semana": 5, "canal": "Influencers", "exposiciones": 320000, "alcance": 200000, "clics": 16000, "visitas": 12000, "descargas": 4000, "activados": 1440, "compras": 640, "retenidos": 800}, {"semana": 6, "canal": "Influencers", "exposiciones": 360000, "alcance": 225000, "clics": 18000, "visitas": 13500, "descargas": 4500, "activados": 1620, "compras": 720, "retenidos": 900}, {"semana": 7, "canal": "Influencers", "exposiciones": 360000, "alcance": 225000, "clics": 18000, "visitas": 13500, "descargas": 4500, "activados": 1620, "compras": 720, "retenidos": 900}, {"semana": 8, "canal": "Influencers", "exposiciones": 360000, "alcance": 225000, "clics": 18000, "visitas": 13500, "descargas": 4500, "activados": 1620, "compras": 720, "retenidos": 900}, {"semana": 9, "canal": "Influencers", "exposiciones": 400000, "alcance": 250000, "clics": 20000, "visitas": 15000, "descargas": 5000, "activados": 1800, "compras": 800, "retenidos": 1000}, {"semana": 10, "canal": "Influencers", "exposiciones": 400000, "alcance": 250000, "clics": 20000, "visitas": 15000, "descargas": 5000, "activados": 1800, "compras": 800, "retenidos": 1000}, {"semana": 11, "canal": "Influencers", "exposiciones": 400000, "alcance": 250000, "clics": 20000, "visitas": 15000, "descargas": 5000, "activados": 1800, "compras": 800, "retenidos": 1000}, {"semana": 12, "canal": "Influencers", "exposiciones": 360000, "alcance": 225000, "clics": 18000, "visitas": 13500, "descargas": 4500, "activados": 1620, "compras": 720, "retenidos": 900}];
