// Copiado de lucas-bros (2/js) en 2de54bf. Si cambia allí, se puede volver a copiar.
// Sólo la paleta y el dibujo de sprites (sin los personajes del juego).
// =============================================================
// SPRITES — pixel art de todos los personajes
// =============================================================
//
// Cada sprite es un grid de caracteres. Cada letra es un color de la
// PALETA. Para cambiar el aspecto de un personaje, basta con cambiar
// las letras de su grid o los colores que se le pasan al generador
// (kidGrid, girlGrid, adultGrid). ¡Nada de imágenes externas!
//
// El motor añade solo:
//   - un contorno oscuro alrededor de cada sprite,
//   - sombreado (luz arriba-izquierda, sombra abajo-derecha),
//   - fotogramas de animación (andar, saltar, caer, parpadear...).
//
// Convención del grid:
//   '.' = transparente
//   'K' = negro (contorno)       'W' = blanco
//   's' = piel clara             'S' = piel oscura
//   'h' = pelo marrón            'H' = pelo rubio
//   'G' = pelo gris              'n' = pelo negro       'q' = pelo pelirrojo
//   'r' = rojo        'R' = rojo oscuro
//   'b' = azul        'B' = azul marino     'u' = vaquero
//   'c' = cyan
//   'g' = verde       'D' = verde oscuro
//   'y' = amarillo    'o' = naranja
//   'p' = rosa        'P' = morado          'l' = lila
//   'm' = marrón oscuro (zapatos / madera)
//   't' = gris claro  'T' = gris oscuro

const PALETTE = {
  '.': null,
  'K': '#1c1228',
  'W': '#ffffff',
  's': '#fdd2ac',
  'S': '#c89060',
  'h': '#5a3218',
  'H': '#ffd25a',
  'G': '#c4c4cc',
  'n': '#2a2230',
  'q': '#d8642a',
  'r': '#e0342c',
  'R': '#8a1420',
  'b': '#2f6cf0',
  'B': '#1c2c6c',
  'u': '#4a78c8',
  'c': '#20c0f0',
  'g': '#30b040',
  'D': '#106020',
  'y': '#f8d020',
  'o': '#f88420',
  'p': '#fca8c0',
  'P': '#7a40b0',
  'l': '#c8a0f0',
  'm': '#5c3418',
  't': '#b0b0b8',
  'T': '#50505c',
  'e': '#241838',   // ojos (no se sombrean)
};

// Animaciones por sprite base: KID_ANIMS.get(grid) -> {idle, blink, walk[4], jump, fall, hurt, slip[2], sit}
const KID_ANIMS = new Map();
// Cuántas filas (lógicas) forman la "cabeza" de cada grid (modo cabezón).
const SPRITE_HEAD_ROWS = new Map();
// -------------------------------------------------------------

// Tamaño LÓGICO del sprite (las rejillas hi-res cuentan la mitad).
function gridSize(grid) {
  let w = 0;
  for (const r of grid) if (r.length > w) w = r.length;
  if (HIRES_GRIDS.has(grid)) return { w: w / 2, h: grid.length / 2 };
  return { w, h: grid.length };
}
function spriteH(grid) { return HIRES_GRIDS.has(grid) ? grid.length / 2 : grid.length; }

// Altura "útil" (sin filas vacías por abajo) — para apoyar los pies en el suelo.
const _contentH = new Map();
function gridContentHeight(grid) {
  let v = _contentH.get(grid);
  if (v !== undefined) return v;
  v = grid.length;
  while (v > 0 && /^\.*$/.test(grid[v - 1])) v--;
  if (HIRES_GRIDS.has(grid)) v = Math.ceil(v / 2);
  _contentH.set(grid, v);
  return v;
}

const _spriteCache = new Map();
const HAIR_CHARS = new Set(['h', 'H', 'G', 'n', 'q']);
const SPR_RES = 2; // los sprites se generan al doble de resolución (estilo 16 bits)

// Convierte el grid en un canvas "16 bits":
//   1. Quita el contorno negro exterior dibujado a mano.
//   2. Escala x2 con Scale2x (EPX), que redondea diagonales y curvas.
//   3. Sombreado en varios tonos (luz arriba-izquierda), sombra que
//      proyecta la cabeza sobre el cuerpo y brillo en el pelo.
//   4. Brillo en las pupilas.
//   5. Contorno fino de color (más oscuro que el píxel vecino).
function _buildSprite(grid, flipped, big, flash) {
  const hires = HIRES_GRIDS.has(grid);
  const { w: gw, h: gh } = (() => { let m = 0; for (const r of grid) if (r.length > m) m = r.length; return { w: m, h: grid.length }; })();
  // 1) matriz de caracteres (volteada si hace falta)
  const src = [];
  for (let y = 0; y < gh; y++) {
    const row = [];
    for (let x = 0; x < gw; x++) {
      const sx = flipped ? gw - 1 - x : x;
      const ch = grid[y][sx] || '.';
      row.push(PALETTE[ch] ? ch : '.');
    }
    src.push(row);
  }
  const at0 = (x, y) => (x < 0 || y < 0 || x >= gw || y >= gh) ? '.' : src[y][x];
  // contorno exterior negro -> transparente (lo rehacemos más fino)
  const base = src.map((row, y) => row.map((ch, x) => {
    if (ch !== 'K') return ch;
    const n = [at0(x - 1, y), at0(x + 1, y), at0(x, y - 1), at0(x, y + 1)];
    return n.includes('.') ? '.' : ch;
  }));

  let w, h, W2, H2, g2;
  const glints = [];
  if (hires) {
    // 2') ya viene a doble resolución: se usa tal cual
    w = gw / 2; h = gh / 2; W2 = gw; H2 = gh;
    g2 = base;
  } else {
    w = gw; h = gh;
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? '.' : base[y][x];
    // 2) Scale2x
    W2 = w * 2; H2 = h * 2;
    g2 = [];
    for (let y = 0; y < H2; y++) g2.push(new Array(W2).fill('.'));
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const P = base[y][x];
        const A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
        g2[y * 2][x * 2]         = (C === A && C !== D && A !== B) ? A : P;
        g2[y * 2][x * 2 + 1]     = (A === B && A !== C && B !== D) ? B : P;
        g2[y * 2 + 1][x * 2]     = (D === C && D !== B && C !== A) ? C : P;
        g2[y * 2 + 1][x * 2 + 1] = (B === D && B !== A && D !== C) ? D : P;
        // pupila junto a blanco = ojo -> brillito
        if (P === 'K' && (at(x - 1, y) === 'W' || at(x + 1, y) === 'W')) glints.push([x * 2 + (at(x - 1, y) === 'W' ? 1 : 0), y * 2]);
      }
    }
  }
  const at2 = (x, y) => (x < 0 || y < 0 || x >= W2 || y >= H2) ? '.' : g2[y][x];
  const isEdge = (c) => c === '.' || c === 'K';

  const P = 2; // margen (en píxeles del canvas) para el contorno
  const [cv, c] = makeCanvas(W2 + P * 2, H2 + P * 2);
  for (let y = 0; y < H2; y++) {
    for (let x = 0; x < W2; x++) {
      const ch = g2[y][x];
      if (ch === '.') {
        // 5) contorno de color
        let nb = null;
        for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
          const v = at2(x + dx, y + dy);
          if (v !== '.' && v !== 'K') { nb = v; break; }
        }
        if (nb) {
          c.fillStyle = flash ? '#ffffff' : shade(PALETTE[nb], -0.72);
          c.fillRect(x + P, y + P, 1, 1);
        }
        continue;
      }
      let col = PALETTE[ch];
      if (flash) { c.fillStyle = '#ffffff'; c.fillRect(x + P, y + P, 1, 1); continue; }
      if (ch === 'K') col = '#2a1c38';
      if (ch !== 'K' && ch !== 'W' && ch !== 'e') {
        // 3) sombreado por distancia al borde
        let amt = 0;
        if (isEdge(at2(x + 1, y)) || isEdge(at2(x, y + 1))) amt -= 0.26;
        else if (isEdge(at2(x + 2, y)) || isEdge(at2(x, y + 2))) amt -= 0.12;
        if (amt === 0) {
          if (isEdge(at2(x - 1, y)) || isEdge(at2(x, y - 1))) amt += 0.2;
          else if (isEdge(at2(x - 2, y)) || isEdge(at2(x, y - 2))) amt += 0.08;
        }
        // sombra proyectada: color distinto justo encima (cabeza sobre camiseta...)
        const up1 = at2(x, y - 1), up2 = at2(x, y - 2);
        if ((up1 !== ch && !isEdge(up1)) || (up2 !== ch && !isEdge(up2) && up1 === ch)) {
          if (!HAIR_CHARS.has(ch)) amt -= up1 !== ch ? 0.16 : 0.08;
        }
        // brillo del pelo: una franja clara cerca de la parte de arriba
        if (HAIR_CHARS.has(ch) && isEdge(at2(x, y - 3)) && !isEdge(at2(x, y - 2)) && (x + y) % 3 !== 0) amt += 0.28;
        // ligero degradado vertical
        amt -= (y / H2) * 0.06;
        col = amt ? shade(col, amt) : col;
      }
      c.fillStyle = col;
      c.fillRect(x + P, y + P, 1, 1);
    }
  }
  // 4) brillos en los ojos
  if (!flash) {
    c.fillStyle = '#ffffff';
    for (const [gx, gy] of glints) c.fillRect(gx + P, gy + P, 1, 1);
  }

  const R = SPR_RES;
  if (!big) return { cv, ox: P / R, oy: P / R, w, h, R };

  // Modo cabezón: la cabeza (primeras headRows filas) al doble de tamaño.
  const headRows = SPRITE_HEAD_ROWS.get(grid) || 0;
  if (!headRows) return { cv, ox: P / R, oy: P / R, w, h, R };
  const ox = Math.floor(w / 2) + 2;   // en píxeles lógicos
  const oy = headRows + 2;
  const [bc, bx] = makeCanvas((ox + w * 2 + 4) * R, (oy + h + 2) * R);
  const headPx = headRows * R + P;     // filas de canvas de la cabeza (incl. margen)
  // cuerpo a tamaño normal
  bx.drawImage(cv, 0, headPx, cv.width, cv.height - headPx,
    ox * R - P, (oy + headRows) * R, cv.width, cv.height - headPx);
  // cabeza a 2x
  bx.drawImage(cv, 0, 0, cv.width, headPx,
    (ox - Math.floor(w / 2)) * R - P * 2, (oy - headRows) * R - P * 2, cv.width * 2, headPx * 2);
  return { cv: bc, ox, oy, w, h, R };
}

function _spriteEntry(grid, flipped, big, flash) {
  let rec = _spriteCache.get(grid);
  if (!rec) { rec = {}; _spriteCache.set(grid, rec); }
  const key = (flipped ? 1 : 0) | (big ? 2 : 0) | (flash ? 4 : 0);
  if (!rec[key]) rec[key] = _buildSprite(grid, flipped, big, flash);
  return rec[key];
}

// Dibuja un sprite con su esquina superior-izquierda en (x, y).
// opts: { flash, scaleX, scaleY, rot, alpha } — escala y rotación se
// aplican respecto al centro de los pies del sprite.
function drawSprite(ctx, grid, x, y, flipped = false, opts = null) {
  const big = Sprites.bigHead && SPRITE_HEAD_ROWS.has(grid);
  const e = _spriteEntry(grid, flipped, big, opts && opts.flash);
  const dw = e.cv.width / e.R, dh = e.cv.height / e.R;
  if (!opts || (!opts.scaleX && !opts.scaleY && !opts.rot && (opts.alpha === undefined || opts.alpha === 1))) {
    ctx.drawImage(e.cv, snap(x - e.ox), snap(y - e.oy), dw, dh);
    return;
  }
  ctx.save();
  if (opts.alpha !== undefined) ctx.globalAlpha *= opts.alpha;
  ctx.translate(snap(x + e.w / 2), snap(y + e.h));
  if (opts.rot) ctx.rotate(opts.rot);
  ctx.scale(opts.scaleX || 1, opts.scaleY || 1);
  ctx.drawImage(e.cv, -e.w / 2 - e.ox, -e.h - e.oy, dw, dh);
  ctx.restore();
}

// Elige el fotograma de animación adecuado para un personaje.
//   state: 'idle' | 'walk' | 'jump' | 'fall' | 'hurt' | 'slip' | 'sit'
function animFrame(grid, state, t) {
  const a = KID_ANIMS.get(grid);
  if (!a) return grid;
  if (state === 'walk') return a.walk[Math.floor(t) % a.walk.length];
  if (state === 'slip') return a.slip ? a.slip[Math.floor(t) % a.slip.length] : a.fall;
  if (state === 'sit') return a.sit || a.hurt;
  if (state === 'jump') return a.jump;
  if (state === 'fall') return a.fall;
  if (state === 'hurt') return a.hurt;
  // parpadeo de vez en cuando
  return (Math.floor(t) % 180) < 7 ? a.blink : a.idle;
}

// Ritmo de los pasos (también de lucas-bros/2/js/sprites.js).
const ANIM_MAX_STEP = 0.15;
function strideOf(grid) {
  const a = KID_ANIMS.get(grid);
  return a ? a.stride || 0.12 : 0.12;
}
function walkAnimStep(vx, sprite) { return Math.min(Math.abs(vx) * strideOf(sprite), ANIM_MAX_STEP); }

const Sprites = { bigHead: false };
