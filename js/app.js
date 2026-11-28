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
    btnSonido.textContent = Idioma.ui(sonido ? 'sonidoSi' : 'sonidoNo');
    btnSonido.setAttribute('aria-label', Idioma.ui(sonido ? 'sonidoOn' : 'sonidoOff'));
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
    b.addEventListener('click', () => Escenario.elegir(i));
    grupo.appendChild(b);
    return b;
  });

  // ---------- ficha ----------
  let escribiendo = null;
  function mostrar(i, conSonido = true) {
    const t = Idioma.t;
    const f = FAMILIA[i];
    history.replaceState(null, '', '#' + f.id);
    botones.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    const ficha = $('#ficha');
    ficha.style.setProperty('--c', f.color);
    $('#ficha-nombre').textContent = f.nombre;
    $('#ficha-clase').textContent = t(f.clase);
    dibujarRetrato($('#retrato'), f.sprite);

    const at = $('#ficha-atributos');
    at.innerHTML = '';
    for (const [nom, val] of f.atributos.slice(0, 3)) {
      const li = document.createElement('li');
      const n = document.createElement('span'); n.className = 'at-nom'; n.textContent = t(nom);
      const barra = document.createElement('span'); barra.className = 'barra';
      barra.setAttribute('role', 'img'); barra.setAttribute('aria-label', Idioma.ui('deDiez')(val));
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
    const texto = t(f.texto);
    p.setAttribute('aria-label', texto);
    if (quieto) { p.textContent = texto; return; }
    let n = 0;
    p.textContent = '';
    escribiendo = setInterval(() => {
      n += 2;
      p.textContent = texto.slice(0, n);
      if (n >= texto.length) clearInterval(escribiendo);
    }, 18);
    if (conSonido) blip([523, 784]);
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
  const enlacesProyectos = PROYECTOS.map((p) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = p.url;
    a.textContent = '▶ ' + p.titulo;
    li.appendChild(a);
    menu.appendChild(li);
    return a;
  });

  // ---------- idioma ----------
  const btnIdioma = $('#idioma');
  function aplicarIdioma() {
    const ui = Idioma.ui, t = Idioma.t, lang = Idioma.actual;
    document.documentElement.lang = lang;
    document.title = ui('titulo');
    $('#meta-desc').setAttribute('content', ui('descripcion'));
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = ui(el.dataset.t); });
    document.querySelectorAll('[data-t-aria]').forEach((el) => el.setAttribute('aria-label', ui(el.dataset.tAria)));
    const c = $('#contacto');
    c.textContent = ui('contacto');
    c.href = 'mailto:' + ui('correo');
    c.title = ui('correo');
    PROYECTOS.forEach((p, i) => { enlacesProyectos[i].title = t(p.resumen); });
    FAMILIA.forEach((f, i) => botones[i].setAttribute('aria-label', `${f.nombre}: ${t(f.clase)}`));
    btnIdioma.textContent = ui('otroIdioma');
    btnIdioma.lang = lang === 'es' ? 'en' : 'es';
    btnIdioma.setAttribute('aria-label', ui('otroIdiomaAria'));
    pintarSonido();
  }
  btnIdioma.addEventListener('click', () => {
    Idioma.cambiar(Idioma.actual === 'es' ? 'en' : 'es');
    aplicarIdioma();
    mostrar(Escenario.elegido, false);
    blip([440, 660]);
  });
  aplicarIdioma();

  Escenario.iniciar($('#escenario'), $('#paneles'), botones, mostrar);
  // marball.org/#lucas abre directamente la ficha de Lucas
  const inicial = FAMILIA.findIndex((f) => '#' + f.id === location.hash);
  Escenario.elegir(Math.max(0, inicial));
})();
