// =============================================================
// APP — une el escenario con la ficha, los botones y los proyectos
// =============================================================

(() => {
  const $ = (s) => document.querySelector(s);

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
  // Rellena la ficha con los datos de un personaje (sin efectos).
  function rellenar(f) {
    const t = Idioma.t;
    $('#ficha').style.setProperty('--c', f.color);
    $('#ficha-nombre').textContent = f.nombre;
    $('#ficha-clase').textContent = t(f.clase);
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
        barra.appendChild(s);
      }
      li.append(n, barra);
      at.appendChild(li);
    }
    $('#ficha-texto').textContent = t(f.texto);
  }

  function mostrar(i, conSonido = true) {
    const f = FAMILIA[i];
    history.replaceState(null, '', '#' + f.id);
    botones.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    rellenar(f);
    dibujarRetrato($('#retrato'), f.sprite);
    if (conSonido) blip([523, 784]);
  }

  // La ficha mide siempre lo mismo: la altura del personaje con más texto
  // (en el idioma y el ancho actuales). Así el suelo no sube y baja.
  const paneles = $('#paneles');
  function igualarAltura() {
    paneles.style.height = 'auto';
    let max = 0;
    for (const f of FAMILIA) {
      rellenar(f);
      max = Math.max(max, paneles.offsetHeight);
    }
    paneles.style.height = `${max}px`;
    rellenar(FAMILIA[Escenario.elegido]);
  }
  let esperaResize = null;
  addEventListener('resize', () => {
    clearTimeout(esperaResize);
    esperaResize = setTimeout(igualarAltura, 120);
  });
  // las tipografías llegan después: al cargar, se vuelve a medir
  if (document.fonts) {
    document.fonts.ready.then(igualarAltura);
    document.fonts.addEventListener('loadingdone', igualarAltura);
  }
  addEventListener('load', igualarAltura);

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
    igualarAltura();
    blip([440, 660]);
  });
  aplicarIdioma();

  Escenario.iniciar($('#escenario'), $('#paneles'), botones, mostrar);
  // marball.org/#lucas abre directamente la ficha de Lucas
  const inicial = FAMILIA.findIndex((f) => '#' + f.id === location.hash);
  Escenario.elegir(Math.max(0, inicial));
  igualarAltura();
})();
