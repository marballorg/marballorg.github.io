// =============================================================
// ESCENARIO — la pantalla de selección de personaje (canvas)
// =============================================================
//
// El paisaje ocupa toda la ventana. El tamaño del píxel se elige para
// que quepan los cinco personajes y siempre es un número par de píxeles
// reales (así el pixel-art sale nítido). El suelo se coloca justo encima
// de la ficha, que tapa la tierra de abajo.

const Escenario = (() => {
  let ctx, canvas, ficha, botones = [];
  let W = 160, H = 120, escala = 4, sueloY = 80;   // en píxeles lógicos
  let t = 0;
  // velocidad del suelo (píxeles lógicos por fotograma): los personajes
  // andan a este ritmo, así que el paisaje pasa y los pies no patinan
  const VEL = 0.45;
  let elegido = 0;
  let alSeleccionar = () => {};
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const pjs = FAMILIA.map((f, i) => ({ f, x: 0, salto: 0, vy: 0, paso: i * 1.3, parp: Math.floor(Math.random() * 180) }));

  function iniciar(cv, fichaEl, btns, onSel) {
    canvas = cv; ficha = fichaEl; botones = btns;
    ctx = canvas.getContext('2d');
    alSeleccionar = onSel;
    canvas.addEventListener('click', (e) => {
      const x = e.clientX * devicePixelRatio / escala;
      let mejor = 0;
      pjs.forEach((p, i) => { if (Math.abs(p.x - x) < Math.abs(pjs[mejor].x - x)) mejor = i; });
      elegir(mejor);
    });
    addEventListener('resize', medir);
    new ResizeObserver(medir).observe(ficha);
    medir();
    requestAnimationFrame(bucle);
  }

  function medir() {
    const dpr = devicePixelRatio || 1;
    const cw = innerWidth, ch = innerHeight;
    // píxel lógico en píxeles CSS: que quepan ~130 de ancho y ~120 de alto
    const objetivo = Math.min(ch / 120, cw / 130) * dpr;
    escala = Math.max(2, Math.floor(objetivo / 2) * 2);
    canvas.width = Math.ceil(cw * dpr);
    canvas.height = Math.ceil(ch * dpr);
    W = canvas.width / escala;
    H = canvas.height / escala;
    const techoFicha = ficha.getBoundingClientRect().top;
    sueloY = Math.floor((techoFicha - 10) * dpr / escala);
    const sep = Math.min(34, (W - 16) / FAMILIA.length);
    pjs.forEach((p, i) => { p.x = Math.round(W / 2 + (i - (pjs.length - 1) / 2) * sep); });
    // botones invisibles encima de cada personaje (ratón, teclado, lector)
    const k = escala / dpr;
    pjs.forEach((p, i) => {
      const b = botones[i]; if (!b) return;
      const h = gridContentHeight(p.f.sprite);
      b.style.left = `${(p.x - sep / 2) * k}px`;
      b.style.width = `${sep * k}px`;
      b.style.top = `${(sueloY - h - 4) * k}px`;
      b.style.height = `${(h + 6) * k}px`;
    });
  }

  function elegir(i) {
    elegido = (i + pjs.length) % pjs.length;
    const p = pjs[elegido];
    if (p.salto === 0 && !quieto) p.vy = -2.1;
    alSeleccionar(elegido);
  }

  // ---------- fondo ----------
  function nube(x, y, k) {
    ctx.fillStyle = '#ffffff';
    pxEllipse(ctx, x, y, Math.round(7 * k), Math.round(2 * k));
    pxEllipse(ctx, x - 3 * k, y - 1, Math.round(4 * k), Math.round(2 * k));
    pxEllipse(ctx, x + 3 * k, y - 2, Math.round(4 * k), Math.round(3 * k));
    ctx.fillStyle = '#d8ecff';
    ctx.fillRect(Math.round(x - 6 * k), Math.round(y + 2 * k - 1), Math.round(12 * k), 1);
  }

  function colinas(base, alto, frec, vel, col, luz) {
    const off = t * vel;
    for (let x = 0; x < W; x++) {
      const u = (x + off) * frec;
      const h = Math.round(alto * (0.55 + 0.3 * Math.sin(u) + 0.15 * Math.sin(u * 2.3 + 1)));
      ctx.fillStyle = col; ctx.fillRect(x, base - h, 1, h + 4);
      ctx.fillStyle = luz; ctx.fillRect(x, base - h, 1, 1);
    }
  }

  function arbol(x, y) {
    ctx.fillStyle = '#6a3a1c'; ctx.fillRect(x - 1, y - 6, 2, 6);
    ctx.fillStyle = '#1e7a3a'; pxDisc(ctx, x, y - 10, 5);
    ctx.fillStyle = '#2e9a4a'; pxDisc(ctx, x - 1, y - 11, 3);
  }

  function envolver(x, ancho) { return ((x % ancho) + ancho) % ancho; }

  function fondo() {
    const cielo = ctx.createLinearGradient(0, 0, 0, sueloY);
    cielo.addColorStop(0, '#3aa4f0');
    cielo.addColorStop(1, '#c4ecff');
    ctx.fillStyle = cielo;
    ctx.fillRect(0, 0, W, sueloY);
    // sol
    // en vertical (móvil) el sol baja para que no lo tape la barra de arriba
    const sx = Math.round(W - 22), sy = Math.round(H > W ? sueloY * 0.42 : Math.min(26, sueloY * 0.3));
    ctx.fillStyle = '#fff6b0'; pxDisc(ctx, sx, sy, 7);
    ctx.fillStyle = '#ffe060'; pxDisc(ctx, sx, sy, 5);
    // nubes repartidas por todo el ancho
    const nN = Math.max(3, Math.round(W / 45));
    for (let i = 0; i < nN; i++) {
      const k = 0.8 + hash2(i, 3) * 0.5;
      const y = Math.round(sueloY * (0.12 + 0.35 * hash2(i, 9)));
      const x = envolver(i * (W + 30) / nN - t * VEL * 0.08 * k, W + 30) - 15;
      nube(x, y, k);
    }
    colinas(sueloY - 10, 22, 0.045, VEL * 0.15, '#8ccc86', '#a8e0a0');
    colinas(sueloY - 2, 16, 0.07, VEL * 0.4, '#4aa860', '#68c478');
    // árboles con paralaje
    const nA = Math.max(3, Math.round(W / 40));
    for (let i = 0; i < nA; i++) {
      const x = envolver(i * (W + 40) / nA + hash2(i, 5) * 20 - t * VEL * 0.7, W + 40) - 20;
      arbol(Math.round(x), sueloY);
    }
    // suelo: hierba + tierra con ladrillos (la ficha tapa la parte de abajo)
    ctx.fillStyle = '#58c040'; ctx.fillRect(0, sueloY, W, 3);
    ctx.fillStyle = '#88e060'; ctx.fillRect(0, sueloY, W, 1);
    ctx.fillStyle = '#c87838'; ctx.fillRect(0, sueloY + 3, W, H - sueloY);
    // el suelo se desplaza a la velocidad de los pasos
    const d = Math.floor(t * VEL);
    ctx.fillStyle = '#a05828';
    for (let y = sueloY + 3; y < H; y += 4) {
      ctx.fillRect(0, y + 3, W, 1);
      const fase = (((y - sueloY - 3) / 4) % 2) * 4;
      for (let x = envolver(fase - d, 8); x < W; x += 8) ctx.fillRect(x, y, 1, 3);
    }
    ctx.fillStyle = '#3c9a30';
    for (let x = envolver(-d, 3); x < W; x += 3) {
      if (hash2(x + d, 7) < 0.5) ctx.fillRect(x, sueloY + 3, 1, 1);
    }
  }

  // ---------- personajes ----------
  function personaje(p, i) {
    const sel = i === elegido;
    let frame, bote = 0;
    if (p.salto < 0) frame = animFrame(p.f.sprite, p.vy < 0 ? 'jump' : 'fall', 0);
    else if (quieto) frame = animFrame(p.f.sprite, 'idle', p.parp);
    else {
      frame = animFrame(p.f.sprite, 'walk', p.paso);
      bote = Math.floor(p.paso) % 2 === 1 ? -1 : 0;   // rebote al dar el paso
    }
    const { w } = gridSize(p.f.sprite);
    const h = gridContentHeight(p.f.sprite);
    const y = sueloY - h + p.salto + bote;
    const k = Math.max(0.4, 1 + p.salto / 20);
    ctx.fillStyle = sel ? 'rgba(255,240,120,0.6)' : 'rgba(20,10,30,0.3)';
    ctx.beginPath();
    ctx.ellipse(p.x, sueloY + 0.5, (sel ? 9 : 6) * k, 1.6 * k, 0, 0, Math.PI * 2);
    ctx.fill();
    drawSprite(ctx, frame, p.x - w / 2, y, false);
    if (sel) flecha(p.x, y - 5, p.f.color);
  }

  function flecha(x, y, col) {
    const b = quieto ? 0 : Math.round(Math.sin(t * 0.12) * 1.5);
    const xx = Math.round(x), yy = Math.round(y + b);
    ctx.fillStyle = '#1c1228';
    for (let r = 0; r < 5; r++) ctx.fillRect(xx - 4 + r, yy - 6 + r, 9 - r * 2, 1);
    ctx.fillStyle = col;
    for (let r = 0; r < 4; r++) ctx.fillRect(xx - 3 + r, yy - 6 + r, 7 - r * 2, 1);
    ctx.fillStyle = '#1c1228'; ctx.fillRect(xx - 4, yy - 13, 9, 7);
    drawPixelText(ctx, '1P', xx - 3, yy - 12, '#ffffff');
  }

  // ---------- bucle ----------
  function bucle() {
    if (!quieto) t++;
    for (const p of pjs) {
      if (p.vy || p.salto < 0) {
        p.vy += 0.14; p.salto += p.vy;
        if (p.salto >= 0) { p.salto = 0; p.vy = 0; }
      }
      if (quieto) p.parp++;
      else if (p.salto === 0) p.paso += walkAnimStep(VEL, p.f.sprite);
    }
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    ctx.imageSmoothingEnabled = false;
    fondo();
    pjs.forEach(personaje);
    requestAnimationFrame(bucle);
  }

  return { iniciar, elegir, get elegido() { return elegido; } };
})();

// Retrato de un personaje en un canvas aparte.
function dibujarRetrato(cv, sprite) {
  const { w } = gridSize(sprite);
  const h = gridContentHeight(sprite);
  const L = 26;   // lado lógico
  const s = 8;    // píxeles reales por píxel lógico
  cv.width = L * s; cv.height = L * s;
  const c = cv.getContext('2d');
  c.setTransform(s, 0, 0, s, 0, 0);
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, L, L);
  const k = h > 20 ? 1 : 1.5;   // los pequeños, más grandes
  c.save();
  c.translate(L / 2, L - 1);
  c.scale(k, k);
  drawSprite(c, sprite, -w / 2, -h, false);
  c.restore();
}
