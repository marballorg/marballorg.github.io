// =============================================================
// LUGARES — los dos paisajes: Ciudad Real y la aldea
// =============================================================
//
// Cada paisaje tiene tres planos que se mueven a distinta velocidad
// (lejos, medio y cerca) y un suelo. Las cosas se generan "por tramos":
// cada tramo tiene un número k y su contenido sale de hash2(k, ...), así
// que el paisaje es infinito pero siempre el mismo.
//
// De noche, las ventanas y las farolas se encienden: se apuntan en
// `luces` y se pintan al final, por encima del velo oscuro.

const Lugares = (() => {
  let ctx, W, H, sueloY, t, VEL, est;
  let luces = [];

  // Repite fn(k, x) cada S píxeles, desplazándose a velocidad v.
  function repetir(v, S, fn) {
    const off = t * v;
    for (let k = Math.floor(off / S) - 1; k * S - off < W + S; k++) fn(k, Math.round(k * S - off));
  }

  function sierra(base, alto, v, frec, col, luz) {
    const off = t * v;
    for (let x = 0; x < W; x++) {
      const u = (x + off) * frec;
      const h = Math.round(alto * (0.55 + 0.3 * Math.sin(u) + 0.15 * Math.sin(u * 2.3 + 1)));
      ctx.fillStyle = col; ctx.fillRect(x, base - h, 1, h + 2);
      ctx.fillStyle = est.nieve ? '#ffffff' : luz; ctx.fillRect(x, base - h, 1, 1);
    }
  }

  function nieveEncima(x, y, w) {
    if (!est.nieve) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, w, 1);
  }

  function luz(x, y, w, h, halo = 0) {
    if (est.noche > 0.5) luces.push({ x, y, w, h, halo });
  }

  // =============================================================
  // CIUDAD REAL
  // =============================================================
  const FACHADAS = ['#efe4cc', '#e2c8a0', '#f4ede0', '#d8a888', '#e8d8b8'];

  function edificio(x, base, w, h, k) {
    const col = FACHADAS[Math.floor(hash2(k, 2) * FACHADAS.length)];
    ctx.fillStyle = col; ctx.fillRect(x, base - h, w, h);
    ctx.fillStyle = shade(col, -0.12); ctx.fillRect(x + w - 1, base - h, 1, h);
    // cornisa o tejado
    ctx.fillStyle = hash2(k, 4) < 0.5 ? '#b0582e' : shade(col, -0.3);
    ctx.fillRect(x - 1, base - h - 1, w + 2, 2);
    nieveEncima(x - 1, base - h - 2, w + 2);
    // ventanas
    for (let wy = base - h + 3; wy < base - 6; wy += 5) {
      for (let wx = x + 2; wx + 2 < x + w - 1; wx += 4) {
        ctx.fillStyle = '#6a86b0';
        ctx.fillRect(wx, wy, 2, 3);
        if (hash2(wx * 3 + k, wy) < 0.5) luz(wx, wy, 2, 3);
      }
    }
    // portal
    ctx.fillStyle = '#5a3a24';
    ctx.fillRect(x + Math.floor(w / 2) - 1, base - 5, 3, 5);
  }

  // La Puerta de Toledo: dos torres con almenas y un arco apuntado.
  function puertaToledo(x, base) {
    const piedra = '#cfae7e', sombra = '#a8865a';
    ctx.fillStyle = piedra;
    ctx.fillRect(x, base - 30, 8, 30);          // torre izquierda
    ctx.fillRect(x + 26, base - 30, 8, 30);     // torre derecha
    ctx.fillRect(x + 8, base - 24, 18, 24);     // cuerpo
    // almenas
    for (const tx of [x, x + 26]) for (let i = 0; i < 8; i += 3) ctx.fillRect(tx + i, base - 32, 2, 2);
    for (let i = x + 9; i < x + 25; i += 3) ctx.fillRect(i, base - 26, 2, 2);
    // sombras y juntas
    ctx.fillStyle = sombra;
    ctx.fillRect(x + 7, base - 30, 1, 30); ctx.fillRect(x + 33, base - 30, 1, 30);
    for (let y = base - 27; y < base; y += 4) { ctx.fillRect(x + 1, y, 6, 1); ctx.fillRect(x + 27, y, 6, 1); }
    // arco apuntado
    ctx.fillStyle = '#3a2a30';
    ctx.fillRect(x + 12, base - 14, 10, 14);
    for (let r = 1; r <= 5; r++) ctx.fillRect(x + 12 + r, base - 14 - r, 10 - 2 * r, 1);
    ctx.fillStyle = sombra;
    ctx.fillRect(x + 11, base - 15, 1, 15); ctx.fillRect(x + 22, base - 15, 1, 15);
    // ventanucos de las torres
    ctx.fillStyle = '#3a2a30';
    ctx.fillRect(x + 3, base - 22, 2, 4); ctx.fillRect(x + 29, base - 22, 2, 4);
    nieveEncima(x, base - 33, 8); nieveEncima(x + 26, base - 33, 8); nieveEncima(x + 8, base - 27, 18);
  }

  function farola(x, base) {
    ctx.fillStyle = '#2a3838';
    ctx.fillRect(x, base - 16, 1, 16);
    ctx.fillRect(x - 1, base - 1, 3, 1);
    ctx.fillRect(x - 2, base - 18, 5, 1);
    ctx.fillStyle = '#f0e8c0'; ctx.fillRect(x - 1, base - 17, 3, 2);
    luz(x - 1, base - 17, 3, 2, 6);
  }

  function arbolCalle(x, base) {
    ctx.fillStyle = '#6a3a1c'; ctx.fillRect(x, base - 6, 1, 6);
    ctx.fillStyle = '#2a7a3a'; pxDisc(ctx, x, base - 9, 4);
    ctx.fillStyle = '#3e9a4e'; pxDisc(ctx, x - 1, base - 10, 2);
    nieveEncima(x - 2, base - 13, 4);
  }

  function señal(x, base, texto) {
    const w = texto.length * 4 + 3;
    ctx.fillStyle = '#7a7a84'; ctx.fillRect(x + Math.floor(w / 2), base - 8, 1, 8);
    ctx.fillStyle = '#d02828'; ctx.fillRect(x, base - 17, w, 9);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 1, base - 16, w - 2, 7);
    drawPixelText(ctx, texto, x + 2, base - 15, '#1c1228');
  }

  function ciudad() {
    // lejos: siluetas de edificios entre la bruma
    repetir(VEL * 0.12, 12, (k, x) => {
      const h = 10 + Math.round(hash2(k, 1) * 22);
      ctx.fillStyle = '#a8bcdc';
      ctx.fillRect(x, sueloY - 6 - h, 11, h + 6);
      nieveEncima(x, sueloY - 7 - h, 11);
    });
    // medio: casas y edificios; de vez en cuando, la Puerta de Toledo
    repetir(VEL * 0.4, 38, (k, x) => {
      if (((k % 6) + 6) % 6 === 2) { puertaToledo(x + 2, sueloY - 2); return; }
      const w = 16 + Math.round(hash2(k, 5) * 14);
      const h = 14 + Math.round(hash2(k, 6) * 24);
      edificio(x + Math.round(hash2(k, 7) * (36 - w)), sueloY - 2, w, h, k);
    });
    // cerca: farolas y árboles de la acera
    repetir(VEL * 0.7, 26, (k, x) => {
      if (k % 2) farola(x, sueloY); else arbolCalle(x, sueloY);
    });
    // la señal de entrada a la ciudad, en el plano del suelo
    repetir(VEL, Math.max(160, W * 1.4), (k, x) => señal(x + 20, sueloY, 'CIUDAD REAL'));
    // acera
    const d = Math.floor(t * VEL);
    ctx.fillStyle = est.nieve ? '#eef2fa' : '#c8c4bc'; ctx.fillRect(0, sueloY, W, 3);
    ctx.fillStyle = est.nieve ? '#ffffff' : '#e4e0d8'; ctx.fillRect(0, sueloY, W, 1);
    ctx.fillStyle = '#8a8890'; ctx.fillRect(0, sueloY + 3, W, H - sueloY);
    ctx.fillStyle = '#a8a6ae';
    for (let x = ((-d % 6) + 6) % 6; x < W; x += 6) ctx.fillRect(x, sueloY + 1, 1, 2);
    ctx.fillStyle = '#7a7880';
    for (let y = sueloY + 5; y < H; y += 4) {
      for (let x = ((-d + y * 3) % 10 + 10) % 10; x < W; x += 10) ctx.fillRect(x, y, 3, 1);
    }
  }

  // =============================================================
  // LA ALDEA — campo manchego: viñas, olivos y la casa
  // =============================================================
  function olivo(x, base) {
    ctx.fillStyle = '#6a5848';
    ctx.fillRect(x, base - 5, 2, 5); ctx.fillRect(x - 1, base - 3, 1, 1); ctx.fillRect(x + 1, base - 7, 1, 2);
    ctx.fillStyle = '#56703e'; pxEllipse(ctx, x + 1, base - 9, 7, 3);
    ctx.fillStyle = '#718c54'; pxEllipse(ctx, x + 1, base - 10, 6, 2);
    ctx.fillStyle = '#93a872'; pxEllipse(ctx, x - 1, base - 11, 3, 1);
    nieveEncima(x - 3, base - 13, 8);
  }

  function casa(x, base) {
    const w = 28, h = 14;
    // paredes encaladas con zócalo azul
    ctx.fillStyle = '#f4f0e6'; ctx.fillRect(x, base - h, w, h);
    ctx.fillStyle = '#dcd6c8'; ctx.fillRect(x + w - 1, base - h, 1, h);
    ctx.fillStyle = '#2a5ab0'; ctx.fillRect(x, base - 2, w, 2);
    // tejado de teja
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = r % 2 ? '#a04a28' : '#b85a32';
      ctx.fillRect(x - 2 + r, base - h - 1 - r, w + 4 - 2 * r, 1);
    }
    nieveEncima(x + 2, base - h - 5, w - 4);
    // chimenea
    ctx.fillStyle = '#e8e2d4'; ctx.fillRect(x + w - 7, base - h - 7, 3, 4);
    nieveEncima(x + w - 7, base - h - 8, 3);
    // puerta y ventanas con recercado azul
    ctx.fillStyle = '#2a5ab0'; ctx.fillRect(x + 11, base - 10, 6, 10);
    ctx.fillStyle = '#6a4028'; ctx.fillRect(x + 12, base - 9, 4, 9);
    for (const vx of [x + 3, x + 21]) {
      ctx.fillStyle = '#2a5ab0'; ctx.fillRect(vx, base - 11, 5, 5);
      ctx.fillStyle = '#3a3040'; ctx.fillRect(vx + 1, base - 10, 3, 3);
      luz(vx + 1, base - 10, 3, 3);
    }
  }

  function aldea() {
    // lejos: sierra baja entre la bruma
    sierra(sueloY - 12, 12, VEL * 0.1, 0.03, '#a8b4cc', '#c0cadc');
    // medio: campo de cereal con hileras de viñas
    const campo = est.nieve ? '#e8ecf4' : '#d8b860';
    ctx.fillStyle = campo; ctx.fillRect(0, sueloY - 14, W, 16);
    ctx.fillStyle = est.nieve ? '#ffffff' : '#e8cc78'; ctx.fillRect(0, sueloY - 14, W, 1);
    for (let fila = 0; fila < 4; fila++) {
      const y = sueloY - 12 + fila * 3;
      const off = t * VEL * (0.3 + fila * 0.08);
      const paso = 3 + fila;
      ctx.fillStyle = fila % 2 ? '#5a8a3a' : '#4a7a30';
      for (let x = ((-off % paso) + paso) % paso; x < W; x += paso) ctx.fillRect(Math.round(x), y, 2, 1 + (fila > 1 ? 1 : 0));
    }
    // cerca: olivos y, de vez en cuando, la casa
    repetir(VEL * 0.7, 30, (k, x) => {
      const n = ((k % 8) + 8) % 8;
      if (n === 3) casa(x - 2, sueloY);
      else if (n !== 4) olivo(x + Math.round(hash2(k, 9) * 8), sueloY);
    });
    // camino de tierra
    const d = Math.floor(t * VEL);
    ctx.fillStyle = est.nieve ? '#eef2fa' : '#c8a060'; ctx.fillRect(0, sueloY, W, 3);
    ctx.fillStyle = est.nieve ? '#ffffff' : '#dcb878'; ctx.fillRect(0, sueloY, W, 1);
    ctx.fillStyle = '#a87848'; ctx.fillRect(0, sueloY + 3, W, H - sueloY);
    for (let x = 0; x < W; x++) {
      const v = hash2(x + d, 3);
      if (v < 0.12) { ctx.fillStyle = '#6a9a3a'; ctx.fillRect(x, sueloY - 1, 1, 1); }   // matojos
      else if (v > 0.9) { ctx.fillStyle = '#8a6038'; ctx.fillRect(x, sueloY + 1, 1, 1); } // piedrecitas
    }
    ctx.fillStyle = '#946638';
    for (let y = sueloY + 5; y < H; y += 3) {
      for (let x = ((-d + y * 5) % 9 + 9) % 9; x < W; x += 9) ctx.fillRect(x, y, 2, 1);
    }
  }

  return {
    NOMBRES: ['ciudad', 'aldea'],
    dibujar(lugar, c, datos) {
      ({ W, H, sueloY, t, VEL } = datos);
      ctx = c; est = Ambiente.estado;
      luces = [];
      if (lugar === 'aldea') aldea(); else ciudad();
    },
    // ventanas y farolas encendidas, por encima del velo de la noche
    encender(c) {
      const a = Math.min(1, (est.noche - 0.5) * 2);
      for (const l of luces) {
        if (l.halo) {
          c.fillStyle = `rgba(255,230,140,${0.18 * a})`;
          pxDisc(c, l.x + 1, l.y + 1, l.halo);
        }
        c.fillStyle = `rgba(255,228,130,${a})`;
        c.fillRect(l.x, l.y, l.w, l.h);
      }
    },
  };
})();
