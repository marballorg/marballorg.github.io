// =============================================================
// AMBIENTE — la hora del día y las fechas especiales
// =============================================================
//
// Se mira la hora y la fecha del ordenador o móvil de quien visita:
//   - de 8 a 19 h es de día; amanece de 6 a 8 y anochece de 19 a 21:30;
//     de noche salen la luna y las estrellas,
//   - del 1 de diciembre al 6 de enero nieva; del 15 de diciembre al 5 de
//     enero, gorros de Papá Noel; el 6 de enero, coronas de Reyes,
//   - 24 y 25 de diciembre: cartel de Navidad; 31 de diciembre y 1 de
//     enero: cartel de año nuevo con confeti,
//   - del 25 de octubre al 1 de noviembre: calabazas de Halloween,
//   - el día del cumpleaños de alguien (campo `cumple: 'MM-DD'` en
//     FAMILIA): gorro de fiesta, cartel y confeti.
//
// Para probarlo sin esperar: ?hora=22 o ?fecha=12-24 (o los dos) en la
// dirección, por ejemplo marball.org/?hora=21&fecha=12-31

const Ambiente = (() => {
  const params = new URLSearchParams(location.search);
  const dos = (n) => String(n).padStart(2, '0');

  function calcular() {
    const ahora = new Date();
    let hora = ahora.getHours() + ahora.getMinutes() / 60;
    let mes = ahora.getMonth() + 1, dia = ahora.getDate(), anio = ahora.getFullYear();
    if (params.has('hora')) hora = parseFloat(params.get('hora')) || 0;
    if (/^\d{1,2}-\d{1,2}$/.test(params.get('fecha') || '')) [mes, dia] = params.get('fecha').split('-').map(Number);
    const md = mes * 100 + dia;
    // 0 = pleno día, 1 = noche cerrada
    let noche;
    if (hora >= 8 && hora < 19) noche = 0;
    else if (hora >= 6 && hora < 8) noche = 1 - (hora - 6) / 2;
    else if (hora >= 19 && hora < 21.5) noche = (hora - 19) / 2.5;
    else noche = 1;
    return {
      noche,
      nieve: md >= 1201 || md <= 106,
      gorros: md >= 1215 || md <= 105,
      coronas: md === 106,
      calabazas: md >= 1025 && md <= 1101,
      navidad: md === 1224 || md === 1225,
      anioNuevo: md === 1231 || md === 101 ? (md === 1231 ? anio + 1 : anio) : 0,
      cumple: FAMILIA.findIndex((f) => f.cumple === `${dos(mes)}-${dos(dia)}`),
    };
  }

  let estado = calcular();
  setInterval(() => { estado = calcular(); }, 60 * 1000);

  // colores del cielo (arriba, abajo) según la hora
  function cielo() {
    const n = estado.noche;
    if (n <= 0.5) {
      const k = n * 2;
      return [mixColor('#3aa4f0', '#5a6ac0', k), mixColor('#c4ecff', '#ffa070', k)];
    }
    const k = (n - 0.5) * 2;
    return [mixColor('#5a6ac0', '#0a1238', k), mixColor('#ffa070', '#24346e', k)];
  }

  function colorNube() {
    const n = estado.noche;
    return n <= 0.5 ? mixColor('#ffffff', '#ffc8a8', n * 2) : mixColor('#ffc8a8', '#46568e', (n - 0.5) * 2);
  }

  // velo de color que se pone encima del paisaje y los personajes
  function velo() {
    const n = estado.noche;
    if (n <= 0) return null;
    if (n <= 0.5) return { color: '#ff7a40', alpha: n * 0.5 };
    return { color: mixColor('#ff7a40', '#101850', (n - 0.5) * 2), alpha: 0.25 + (n - 0.5) * 0.7 };
  }

  // ---------- cielo de noche ----------
  function estrellas(ctx, W, sueloY, t) {
    const a = Math.min(1, Math.max(0, (estado.noche - 0.6) / 0.4));
    if (!a) return;
    const n = Math.round(W * 0.5);
    for (let i = 0; i < n; i++) {
      const x = Math.floor(hash2(i, 11) * W);
      const y = Math.floor(hash2(i, 23) * (sueloY - 10));
      const brillo = 0.5 + 0.5 * Math.sin(t * 0.05 + i);
      ctx.fillStyle = `rgba(255,255,230,${a * (0.35 + 0.65 * brillo)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function luna(ctx, x, y) {
    const a = Math.min(1, Math.max(0, (estado.noche - 0.6) / 0.4));
    if (!a) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6d0'; pxDisc(ctx, x, y, 6);
    ctx.fillStyle = '#e8dcb0';
    ctx.fillRect(x - 3, y - 1, 2, 2); ctx.fillRect(x + 1, y + 2, 2, 1); ctx.fillRect(x + 2, y - 3, 1, 1);
    ctx.restore();
  }

  // ---------- nieve y confeti ----------
  const copos = [];
  function particulas(ctx, W, H, t, quieto, colores) {
    const objetivo = Math.round(W * 0.6);
    while (copos.length < objetivo) {
      copos.push({ x: Math.random() * W, y: Math.random() * H, v: 0.15 + Math.random() * 0.25, g: Math.random() < 0.25, c: Math.floor(Math.random() * 8) });
    }
    for (const c of copos) {
      if (!quieto) {
        c.y += c.v;
        c.x += Math.sin((t + c.c * 40) * 0.02) * 0.15 - 0.1;
        if (c.y > H) { c.y = -2; c.x = Math.random() * W; }
        if (c.x < -2) c.x = W;
      }
      ctx.fillStyle = colores[c.c % colores.length];
      ctx.fillRect(Math.round(c.x), Math.round(c.y), c.g ? 2 : 1, c.g ? 2 : 1);
    }
  }

  // ---------- sombreros ----------
  // cx: centro de la cabeza; top: fila de arriba del pelo; ancho de la cabeza
  function gorroNavidad(ctx, cx, top, ancho) {
    const x0 = Math.round(cx - ancho / 2);
    for (let r = 0; r < 6; r++) {
      const wr = Math.max(1, Math.round((ancho - 2) * (1 - r / 6)));
      const xl = x0 + 1 - Math.round(r * 0.7);
      ctx.fillStyle = r < 2 ? '#e03030' : '#c82024';
      ctx.fillRect(xl, top - r, wr, 1);
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x0 - 4, top - 7, 2, 2);         // pompón, caído hacia atrás
    ctx.fillRect(x0 - 1, top + 1, ancho + 2, 2); // ribete
  }

  function corona(ctx, cx, top, ancho) {
    const x0 = Math.round(cx - ancho / 2);
    ctx.fillStyle = '#ffd030';
    ctx.fillRect(x0, top - 1, ancho, 2);
    for (const dx of [0, Math.floor(ancho / 2), ancho - 1]) ctx.fillRect(x0 + dx, top - 3, 1, 2);
    ctx.fillStyle = '#e02040'; ctx.fillRect(x0 + Math.floor(ancho / 2), top - 1, 1, 1);
  }

  function gorroFiesta(ctx, cx, top) {
    const x = Math.round(cx);
    for (let r = 0; r < 6; r++) {
      const wr = Math.max(1, 5 - Math.floor(r * 0.8));
      ctx.fillStyle = r % 2 ? '#ffd030' : '#ff5a9e';
      ctx.fillRect(x - Math.floor(wr / 2), top - r, wr, 1);
    }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, top - 8, 2, 2);
  }

  function sombrero(ctx, i, cx, top, alto) {
    // ancho aproximado de la cabeza según el tamaño del muñeco
    const ancho = alto > 20 ? 8 : alto < 14 ? 8 : 10;
    if (estado.cumple === i) gorroFiesta(ctx, cx, top);
    else if (estado.coronas) corona(ctx, cx, top, ancho);
    else if (estado.gorros) gorroNavidad(ctx, cx, top, ancho);
  }

  // ---------- calabazas (en el plano del suelo) ----------
  function calabazas(ctx, W, sueloY, desplaz) {
    if (!estado.calabazas) return;
    const n = Math.max(3, Math.round(W / 50));
    for (let i = 0; i < n; i++) {
      const x = Math.round(((i * (W + 30) / n + 12 - desplaz) % (W + 30) + W + 30) % (W + 30) - 15);
      const y = sueloY - 2;
      ctx.fillStyle = '#e07018'; pxEllipse(ctx, x, y, 3, 2);
      ctx.fillStyle = '#f09030'; ctx.fillRect(x - 1, y - 2, 2, 1);
      ctx.fillStyle = '#3a8a2a'; ctx.fillRect(x, y - 3, 1, 1);
      ctx.fillStyle = estado.noche > 0.5 ? '#ffe060' : '#5a2a10';
      ctx.fillRect(x - 2, y - 1, 1, 1); ctx.fillRect(x + 1, y - 1, 1, 1); ctx.fillRect(x - 1, y + 1, 3, 1);
    }
  }

  // ---------- carteles ----------
  function cartel(ctx, texto, cx, y, k) {
    const w = (texto.length * 4 - 1) * k;
    const x0 = Math.round(cx - w / 2);
    ctx.fillStyle = '#1c1228'; ctx.fillRect(x0 - 4, y - 4, w + 8, 5 * k + 8);
    ctx.fillStyle = '#ffd860'; ctx.fillRect(x0 - 3, y - 3, w + 6, 1); ctx.fillRect(x0 - 3, y + 5 * k + 2, w + 6, 1);
    ctx.save();
    ctx.translate(x0, y);
    ctx.scale(k, k);
    drawPixelText(ctx, texto, 0, 0, '#ffffff');
    ctx.restore();
  }

  function textoCartel() {
    const en = Idioma.actual === 'en';
    if (estado.cumple >= 0) {
      const nombre = FAMILIA[estado.cumple].nombre.toUpperCase();
      return en ? `HAPPY BIRTHDAY ${nombre}!` : `FELIZ CUMPLE ${nombre}!`;
    }
    if (estado.anioNuevo) return en ? `HAPPY ${estado.anioNuevo}!` : `FELIZ ${estado.anioNuevo}!`;
    if (estado.navidad) return en ? 'MERRY CHRISTMAS!' : 'FELIZ NAVIDAD!';
    return '';
  }

  const CONFETI = ['#ff5a9e', '#ffd030', '#4a8cff', '#48c858', '#ffffff', '#ff8030'];
  const NIEVE = ['#ffffff', '#eef4ff'];

  return {
    get estado() { return estado; },
    cielo, colorNube, velo, estrellas, luna, sombrero, calabazas, cartel, textoCartel,
    // nieve, o confeti si hay algo que celebrar
    caida(ctx, W, H, t, quieto) {
      if (estado.cumple >= 0 || estado.anioNuevo) particulas(ctx, W, H, t, quieto, CONFETI);
      else if (estado.nieve) particulas(ctx, W, H, t, quieto, NIEVE);
    },
  };
})();
