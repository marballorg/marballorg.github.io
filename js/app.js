// =============================================================
// APP — une el escenario con la ficha, los botones y los proyectos
// =============================================================

(() => {
  const $ = (s) => document.querySelector(s);
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- sonido (apagado hasta que se active) ----------
  let sonido = false, actx = null;
  try { sonido = localStorage.getItem('marball-sonido') === '1'; } catch (e) { /* sin almacenamiento */ }
  function blip(freqs, dur = 0.06) {
    if (!sonido) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      let t0 = actx.currentTime;
      for (const f of freqs) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = 'square'; o.frequency.value = f;
        g.gain.setValueAtTime(0.06, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        o.connect(g).connect(actx.destination);
        o.start(t0); o.stop(t0 + dur);
        t0 += dur;
      }
    } catch (e) { /* sin audio */ }
  }
  const btnSonido = $('#sonido');
  function pintarSonido() {
    btnSonido.textContent = sonido ? '♪ SÍ' : '♪ NO';
    btnSonido.setAttribute('aria-label', sonido ? 'Sonido activado' : 'Sonido desactivado');
    btnSonido.setAttribute('aria-pressed', sonido);
  }
  btnSonido.addEventListener('click', () => {
    sonido = !sonido;
    try { localStorage.setItem('marball-sonido', sonido ? '1' : '0'); } catch (e) { /* nada */ }
    pintarSonido();
    blip([660, 880, 1320]);
  });
  pintarSonido();

  // ---------- botones (invisibles) encima de cada personaje ----------
  const grupo = $('#personajes');
  const botones = FAMILIA.map((f, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `${f.nombre}: ${f.clase}`);
    b.addEventListener('click', () => Escenario.elegir(i));
    grupo.appendChild(b);
    return b;
  });

  // ---------- ficha ----------
  let escribiendo = null;
  function mostrar(i) {
    const f = FAMILIA[i];
    history.replaceState(null, '', '#' + f.id);
    botones.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    const ficha = $('#ficha');
    ficha.style.setProperty('--c', f.color);
    $('#ficha-nombre').textContent = f.nombre;
    $('#ficha-clase').textContent = f.clase;
    dibujarRetrato($('#retrato'), f.sprite);

    const at = $('#ficha-atributos');
    at.innerHTML = '';
    for (const [nom, val] of f.atributos.slice(0, 3)) {
      const li = document.createElement('li');
      const n = document.createElement('span'); n.className = 'at-nom'; n.textContent = nom;
      const barra = document.createElement('span'); barra.className = 'barra';
      barra.setAttribute('role', 'img'); barra.setAttribute('aria-label', `${val} de 10`);
      for (let k = 0; k < 10; k++) {
        const s = document.createElement('i');
        if (k < val) s.className = 'lleno';
        s.style.animationDelay = `${k * 30}ms`;
        barra.appendChild(s);
      }
      li.append(n, barra);
      at.appendChild(li);
    }
    // texto a máquina, como en los RPG
    const p = $('#ficha-texto');
    clearInterval(escribiendo);
    p.setAttribute('aria-label', f.texto);
    if (quieto) { p.textContent = f.texto; return; }
    let n = 0;
    p.textContent = '';
    escribiendo = setInterval(() => {
      n += 2;
      p.textContent = f.texto.slice(0, n);
      if (n >= f.texto.length) clearInterval(escribiendo);
    }, 18);
    blip([523, 784]);
  }

  // ---------- teclado ----------
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const enCampo = e.target.closest && e.target.closest('a, input, textarea');
    if (e.key === 'ArrowRight') { Escenario.elegir(Escenario.elegido + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { Escenario.elegir(Escenario.elegido - 1); e.preventDefault(); }
    else if (/^[1-9]$/.test(e.key) && +e.key <= FAMILIA.length && !enCampo) Escenario.elegir(+e.key - 1);
  });

  // ---------- proyectos en el menú de arriba ----------
  const menu = $('#menu-proyectos');
  PROYECTOS.forEach((p) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = p.url;
    a.title = p.resumen;
    a.textContent = '▶ ' + p.titulo;
    li.appendChild(a);
    menu.appendChild(li);
  });

  Escenario.iniciar($('#escenario'), $('#paneles'), botones, mostrar);
  // marball.org/#lucas abre directamente la ficha de Lucas
  const inicial = FAMILIA.findIndex((f) => '#' + f.id === location.hash);
  Escenario.elegir(Math.max(0, inicial));
})();
