// =============================================================
// APP — une el escenario con la ficha, los botones y los proyectos
// =============================================================

(() => {
  const $ = (s) => document.querySelector(s);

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

  function mostrar(i) {
    const f = FAMILIA[i];
    history.replaceState(null, '', '#' + f.id);
    botones.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    rellenar(f);
    dibujarRetrato($('#retrato'), f.sprite);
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
  }
  btnIdioma.addEventListener('click', () => {
    Idioma.cambiar(Idioma.actual === 'es' ? 'en' : 'es');
    aplicarIdioma();
    mostrar(Escenario.elegido);
    igualarAltura();
  });
  aplicarIdioma();

  Escenario.iniciar($('#escenario'), $('#paneles'), botones, mostrar);
  // marball.org/#lucas abre directamente la ficha de Lucas
  const inicial = FAMILIA.findIndex((f) => '#' + f.id === location.hash);
  Escenario.elegir(Math.max(0, inicial));
  igualarAltura();
})();
