// =============================================================
// IDIOMA — español o inglés
// =============================================================
//
// Se elige así (gana el primero que haya):
//   1. ?lang=es o ?lang=en en la dirección (para compartir enlaces),
//   2. lo que eligió la persona con el botón ES/EN (se recuerda),
//   3. el idioma del navegador: español (o catalán, gallego, euskera)
//      → español; cualquier otro → inglés.

const TEXTOS = {
  es: {
    titulo: 'Marball — La familia Martín Ballester',
    descripcion: 'La web de la familia Martín Ballester: elige personaje y descubre nuestros proyectos.',
    familia: '— La familia Martín Ballester',
    menu: 'Menú',
    contacto: '✉ Contacto',
    correo: 'hola@marball.org',
    elige: 'Elige personaje',
    pistaTeclas: 'o ',
    pista: 'toca a otro personaje',
    deDiez: (v) => `${v} de 10`,
    otroIdioma: 'EN', otroIdiomaAria: 'Switch to English',
    irAldea: '▶ La aldea', irCiudad: '▶ Ciudad Real',
    irAldeaAria: 'Ver el paisaje de la aldea', irCiudadAria: 'Ver el paisaje de Ciudad Real',
  },
  en: {
    titulo: 'Marball — The Martín Ballester family',
    descripcion: 'The Martín Ballester family website: choose a character and discover our projects.',
    familia: '— The Martín Ballester family',
    menu: 'Menu',
    contacto: '✉ Contact',
    correo: 'hello@marball.org',
    elige: 'Choose your character',
    pistaTeclas: 'or ',
    pista: 'tap another character',
    deDiez: (v) => `${v} out of 10`,
    otroIdioma: 'ES', otroIdiomaAria: 'Cambiar a español',
    irAldea: '▶ The village', irCiudad: '▶ Ciudad Real',
    irAldeaAria: 'Show the village landscape', irCiudadAria: 'Show the Ciudad Real landscape',
  },
};

const Idioma = (() => {
  const VALIDOS = ['es', 'en'];
  const HISPANOS = ['es', 'ca', 'gl', 'eu'];

  function detectar() {
    const url = new URLSearchParams(location.search).get('lang');
    if (VALIDOS.includes(url)) return url;
    try {
      const guardado = localStorage.getItem('marball-idioma');
      if (VALIDOS.includes(guardado)) return guardado;
    } catch (e) { /* sin almacenamiento */ }
    const navs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (const l of navs) {
      const c = l.toLowerCase().slice(0, 2);
      if (HISPANOS.includes(c)) return 'es';
      if (c === 'en') return 'en';
    }
    return 'en';
  }

  let actual = detectar();

  return {
    get actual() { return actual; },
    cambiar(nuevo) {
      actual = nuevo;
      try { localStorage.setItem('marball-idioma', nuevo); } catch (e) { /* nada */ }
    },
    // texto de la interfaz
    ui(clave) { return TEXTOS[actual][clave]; },
    // texto de los datos: { es, en } o una cadena igual en los dos idiomas
    t(v) { return v && typeof v === 'object' && !Array.isArray(v) ? (v[actual] ?? v.es) : v; },
  };
})();
