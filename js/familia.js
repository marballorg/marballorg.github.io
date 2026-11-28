// =============================================================
// LA FAMILIA — personajes, fichas y proyectos
// =============================================================
//
// Todo lo que se lee en la web está aquí. Para cambiar una descripción,
// un atributo o un proyecto, basta con editar este archivo.
//
// Los muñecos se montan con el mismo generador que Lucas Bros.
// (js/motor/chargen.js). Las letras de colores son las de la PALETA
// (js/motor/sprites.js); aquí añadimos un par de colores más.

PALETTE['a'] = '#2a8c88';   // verde azulado (sudadera de Cleto)
PALETTE['k'] = '#2c2834';   // negro "cuero" (chupa de Cristina)

// CRISTINA — rockera de verdad: chupa de cuero negra con tachuelas,
// camiseta blanca con un rayo, vaqueros oscuros y botas moteras.
const SPR_CRISTINA = makeCharacter({
  kind: 'adult', woman: true, hair: 'n', hairStyle: 'wavy',
  shirt: 'k', longSleeves: true, pants: 'B', shoes: 'k', mouth: 'grin', brows: true,
  extra: {
    torso: (p, { g, top, bottom }) => {
      const x0 = g.torso.x0, x1 = g.torso.x1;
      // camiseta blanca asomando por la chupa abierta
      for (let y = Math.floor(top + 1); y <= bottom - 2; y++)
        for (let x = x0 + 4; x <= x0 + 8; x++) p.set(x, y, 'W');
      // rayo rojo en la camiseta
      const rx = x0 + 6, ry = Math.floor(top + 3);
      [[1, 0], [0, 1], [-1, 2], [0, 2], [1, 2], [0, 3], [-1, 4]].forEach(([dx, dy]) => p.set(rx + dx, ry + dy, 'r'));
      // solapas y cremallera
      for (let y = Math.floor(top); y < top + 4; y++) { p.set(x0 + 3, y, 'T'); p.set(x0 + 9, y, 'T'); }
      // tachuelas en los hombros
      for (let x = x0 + 1; x <= x1 - 1; x += 2) if (x < x0 + 4 || x > x0 + 8) p.set(x, Math.floor(top + 1), 't');
      // cinturón con hebilla
      const cy = Math.floor(bottom - 1);
      for (let x = x0; x <= x1; x++) p.set(x, cy, 'K');
      p.set(x0 + 6, cy, 't'); p.set(x0 + 7, cy, 't');
    },
  },
});

// CLETO (padre) — corredor: gafas, sudadera, pantalón corto y dorsal.
const SPR_CLETO_PAPA = makeCharacter({
  kind: 'adult', hair: 'h', hairStyle: 'short', glasses: true, glassesFrame: 'T',
  shirt: 'a', pants: 'B', shorts: true, socks: true, shoes: 'o', mouth: 'smile',
  extra: {
    torso: (p, { g, top }) => {
      // dorsal de carrera
      const x0 = g.torso.x0 + 3, y0 = Math.floor(top + 4);
      p.rect(x0, y0, 7, 5, 'W');
      p.rect(x0 + 2, y0 + 1, 1, 3, 'r'); p.rect(x0 + 4, y0 + 1, 2, 1, 'r');
      p.set(x0 + 5, y0 + 2, 'r'); p.rect(x0 + 4, y0 + 3, 2, 1, 'r');
    },
  },
});

// LUCAS y CLETO (hijo) — iguales que en Lucas Bros.
const _stripe = (col, at = 0.35) => ({
  torso: (p, { g, top, bottom }) => {
    const y = Math.floor(top + (bottom - top) * at);
    for (let x = g.torso.x0; x <= g.torso.x1; x++) { p.set(x, y, col); p.set(x, y + 1, col); }
  },
});
const SPR_LUCAS = makeCharacter({ hair: 'h', hairStyle: 'short', shirt: 'b', pants: 'B', shoes: 'r', extra: _stripe('W') });
// Cleto: pelo de punta. En el juego ('spiky') las puntas no caben en el
// sprite y la cabeza queda cuadrada; aquí se le añaden 4 filas por arriba
// y se dibujan las puntas del pelo de pincho.
const _nuca = (L, { dy: d }) => {
  const dy = Math.round(d);
  for (const [x, y] of [[5, 5], [4, 6], [5, 6], [4, 8], [5, 8], [5, 9]]) L.set(x, y + dy, 'h');
};
const _puntas = (L, { dy: d }) => {
  const EXTRA = 4;
  for (let i = 0; i < EXTRA; i++) L.d.unshift(new Array(L.w).fill('.'));
  L.h += EXTRA;
  const base = EXTRA + 2 + Math.round(d);   // fila de arriba del pelo
  // pelo de pincho: muchas puntas juntas, tiesas, algo inclinadas hacia atrás
  for (const [cx, alto] of [[8, 3], [11, 5], [14, 6], [17, 6], [20, 5], [22.5, 3]]) {
    for (let k = 0; k < alto + 1; k++) {
      const ancho = Math.max(1, Math.round(3.6 * (1 - k / (alto + 1))));
      const x0 = Math.round(cx - k * 0.35 - ancho / 2);
      for (let x = x0; x < x0 + ancho; x++) L.set(x, base - k + 1, 'h');
    }
  }
};
const SPR_CLETO = makeCharacter({
  hair: 'h', hairStyle: 'short', shirt: 'g', pants: 'B', shoes: 'W', tall: true,
  extra: { ..._stripe('y', 0.3), face: _nuca, front: _puntas },
});

// DIEGO — el pequeño, con su peto vaquero.
const SPR_DIEGO = makeCharacter({
  kind: 'toddler', hair: 'h', hairStyle: 'curly', shirt: 'r', pants: 'b', shoes: 'y', mouth: 'grin',
  extra: {
    torso: (p, { g, top, bottom }) => {
      for (let y = Math.floor(top + 2); y <= bottom; y++)
        for (let x = g.torso.x0 + 1; x <= g.torso.x1 - 1; x++) p.set(x, y, 'b');
      p.set(g.torso.x0 + 1, top + 1, 'b'); p.set(g.torso.x1 - 1, top + 1, 'b');
      p.set(g.torso.x0 + 3, top + 3, 'y');
    },
  },
});

// -------------------------------------------------------------
// FICHAS. Los atributos van de 0 a 10.
// -------------------------------------------------------------
const FAMILIA = [
  {
    id: 'cristina', nombre: 'Cristina', sprite: SPR_CRISTINA, color: '#ff5a6e',
    clase: 'Ingeniera química · Rockera',
    texto: 'Ingeniera química y rockera de chupa de cuero, fan del rock de los 60: la música la acompaña ' +
      'a todas partes. Vive rodeada de chicos y es la que pone orden en casa. ' +
      '¡Sin ella esto sería un caos!',
    atributos: [['Música', 10], ['Rock de los 60', 10], ['Orden', 10], ['Paciencia', 9]],
    especial: ['¡Música, maestro!', 'Pone un disco de rock de los 60 a todo volumen y hasta Diego se pone a bailar.'],
  },
  {
    id: 'cleto-papa', nombre: 'Cleto', sprite: SPR_CLETO_PAPA, color: '#3cc8c0',
    clase: 'Ingeniero informático · Corredor',
    texto: 'Ingeniero informático. Cuando no está delante del ordenador, está sumando ' +
      'kilómetros: le encanta correr. Con Lucas y Cleto programa los juegos de la casa.',
    atributos: [['Correr', 9], ['Programar', 9], ['Orden', 4]],
    especial: ['Sprint final', 'Acelera a tope en los últimos metros de la carrera.'],
  },
  {
    id: 'lucas', nombre: 'Lucas', sprite: SPR_LUCAS, color: '#4a8cff',
    clase: 'Hermano mayor · Jugón',
    texto: 'El mayor de los tres. Le encantan los videojuegos… tanto que tiene uno propio: ' +
      'Lucas Bros., que hemos hecho juntos y del que es el protagonista.',
    atributos: [['Videojuegos', 10], ['Ideas', 9], ['Orden', 3]],
    especial: ['Boomerang', 'Lo lanza y siempre vuelve. Que se lo pregunten a los profes de Lucas Bros.'],
    enlace: ['▶ Jugar a Lucas Bros.', '/lucas-bros/'],
  },
  {
    id: 'cleto', nombre: 'Cleto', sprite: SPR_CLETO, color: '#48c858',
    clase: 'Hermano mediano · Jugón',
    texto: 'El mediano. Gran jugón de videojuegos y el otro protagonista de Lucas Bros., ' +
      'donde salta con su camiseta verde y su pelo de pincho.',
    atributos: [['Videojuegos', 10], ['Saltos', 9], ['Orden', 3]],
    especial: ['Combo de pisotones', 'Cada enemigo pisado sin tocar el suelo vale el doble.'],
    enlace: ['▶ Jugar a Lucas Bros.', '/lucas-bros/'],
  },
  {
    id: 'diego', nombre: 'Diego', sprite: SPR_DIEGO, color: '#ffc840',
    clase: 'Hermano pequeño · Sombra de sus hermanos',
    texto: 'El pequeño de la casa. Lo que más le gusta del mundo es estar con sus hermanos: ' +
      'a donde van ellos, va él.',
    atributos: [['Energía', 10], ['Achuchones', 10], ['Seguir a sus hermanos', 10]],
    especial: ['¡Yo también!', 'Se apunta a cualquier plan de sus hermanos en menos de un segundo.'],
  },
];

// -------------------------------------------------------------
// PROYECTOS (salen en el menú de arriba)
// -------------------------------------------------------------
const PROYECTOS = [
  {
    titulo: 'Lucas Bros.',
    resumen: 'Plataformas 16 bits · 2 juegos',
    texto: 'Plataformas de 16 bits hecho con Lucas y Cleto. Dos juegos: «La aventura del cole» y «Los profes contraatacan».',
    imagen: 'img/lucas-bros.png',
    url: '/lucas-bros/',
  },
];
