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
// Cleto: pelo de pincho (igual que en Lucas Bros.). Se añaden 4 filas por
// arriba del sprite para que quepan las puntas.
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
// FICHAS, en español (es) e inglés (en). Los atributos van de 0 a 10.
// -------------------------------------------------------------
const ORDEN = { es: 'Orden', en: 'Tidiness' };
const VIDEOJUEGOS = { es: 'Videojuegos', en: 'Video games' };

const FAMILIA = [
  {
    id: 'cristina', nombre: 'Cristina', sprite: SPR_CRISTINA, color: '#ff5a6e',
    clase: { es: 'Ingeniera química · Rockera', en: 'Chemical engineer · Rocker' },
    texto: {
      es: 'Ingeniera química y rockera de chupa de cuero, fan del rock de los 60: la música la acompaña ' +
        'a todas partes. Vive rodeada de chicos y es la que pone orden en casa. ' +
        '¡Sin ella esto sería un caos!',
      en: 'Chemical engineer and leather-jacket rocker, a big fan of 60s rock: music goes everywhere ' +
        'with her. Surrounded by boys, she is the one who keeps the house in order. ' +
        'Without her it would be total chaos!',
    },
    atributos: [[{ es: 'Música', en: 'Music' }, 10], [{ es: 'Rock de los 60', en: '60s rock' }, 10], [ORDEN, 10], [{ es: 'Paciencia', en: 'Patience' }, 9]],
    especial: [{ es: '¡Música, maestro!', en: 'Hit it!' },
      { es: 'Pone un disco de rock de los 60 a todo volumen y hasta Diego se pone a bailar.',
        en: 'Puts on a 60s rock record at full blast and even Diego starts dancing.' }],
  },
  {
    id: 'cleto-papa', nombre: 'Cleto', sprite: SPR_CLETO_PAPA, color: '#3cc8c0',
    clase: { es: 'Ingeniero informático · Corredor', en: 'Software engineer · Runner' },
    texto: {
      es: 'Ingeniero informático. Cuando no está delante del ordenador, está sumando ' +
        'kilómetros: le encanta correr. Con Lucas y Cleto programa los juegos de la casa.',
      en: 'Software engineer. When he is not at the computer, he is clocking up the miles: ' +
        'he loves running. Together with Lucas and Cleto he codes the family games.',
    },
    atributos: [[{ es: 'Correr', en: 'Running' }, 9], [{ es: 'Programar', en: 'Coding' }, 9], [ORDEN, 4]],
    especial: [{ es: 'Sprint final', en: 'Final sprint' },
      { es: 'Acelera a tope en los últimos metros de la carrera.', en: 'Goes full speed in the last metres of the race.' }],
  },
  {
    id: 'lucas', nombre: 'Lucas', sprite: SPR_LUCAS, color: '#4a8cff',
    clase: { es: 'Hermano mayor · Jugón', en: 'Big brother · Gamer' },
    texto: {
      es: 'El mayor de los tres. Le encantan los videojuegos… tanto que tiene uno propio: ' +
        'Lucas Bros., que hemos hecho juntos y del que es el protagonista.',
      en: 'The oldest of the three. He loves video games… so much that he has his own: ' +
        'Lucas Bros., which we made together and where he is the hero.',
    },
    atributos: [[VIDEOJUEGOS, 10], [{ es: 'Ideas', en: 'Ideas' }, 9], [ORDEN, 3]],
    especial: [{ es: 'Boomerang', en: 'Boomerang' },
      { es: 'Lo lanza y siempre vuelve. Que se lo pregunten a los profes de Lucas Bros.',
        en: 'He throws it and it always comes back. Just ask the teachers in Lucas Bros.' }],
  },
  {
    id: 'cleto', nombre: 'Cleto', sprite: SPR_CLETO, color: '#48c858',
    clase: { es: 'Hermano mediano · Jugón', en: 'Middle brother · Gamer' },
    texto: {
      es: 'El mediano. Gran jugón de videojuegos y el otro protagonista de Lucas Bros., ' +
        'donde salta con su camiseta verde y su pelo de pincho.',
      en: 'The middle one. A huge video game fan and the other hero of Lucas Bros., ' +
        'where he jumps around in his green T-shirt and spiky hair.',
    },
    atributos: [[VIDEOJUEGOS, 10], [{ es: 'Saltos', en: 'Jumping' }, 9], [ORDEN, 3]],
    especial: [{ es: 'Combo de pisotones', en: 'Stomp combo' },
      { es: 'Cada enemigo pisado sin tocar el suelo vale el doble.',
        en: 'Every enemy stomped without touching the ground is worth double.' }],
  },
  {
    id: 'diego', nombre: 'Diego', sprite: SPR_DIEGO, color: '#ffc840',
    clase: { es: 'Hermano pequeño · Sombra de sus hermanos', en: 'Little brother · His brothers\' shadow' },
    texto: {
      es: 'El pequeño de la casa. Lo que más le gusta del mundo es estar con sus hermanos: ' +
        'a donde van ellos, va él.',
      en: 'The youngest. What he loves most in the world is being with his brothers: ' +
        'wherever they go, he goes.',
    },
    atributos: [[{ es: 'Energía', en: 'Energy' }, 10], [{ es: 'Achuchones', en: 'Hugs' }, 10],
      [{ es: 'Seguir a sus hermanos', en: 'Tagging along' }, 10]],
    especial: [{ es: '¡Yo también!', en: 'Me too!' },
      { es: 'Se apunta a cualquier plan de sus hermanos en menos de un segundo.',
        en: 'Joins any of his brothers\' plans in less than a second.' }],
  },
];

// -------------------------------------------------------------
// PROYECTOS (salen en el menú de arriba)
// -------------------------------------------------------------
const PROYECTOS = [
  {
    titulo: 'Lucas Bros.',
    resumen: { es: 'Plataformas 16 bits · 2 juegos', en: '16-bit platformer · 2 games (in Spanish)' },
    url: '/lucas-bros/',
  },
];
