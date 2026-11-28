# marball.org

La web de la familia Martín Ballester: una pantalla de **elige personaje**
con estética de 16 bits. Al elegir a cada uno sale su ficha; los proyectos
y el contacto están en el menú de arriba.

Cada ficha tiene su enlace: `marball.org/#lucas`, `#cristina`, `#diego`...

Para verla sin internet: abre `index.html` en el navegador (o
`python3 -m http.server` y entra en http://localhost:8000).

## Qué tocar

| Quiero cambiar…                         | Archivo |
|-----------------------------------------|---------|
| Descripciones, atributos, especiales    | `js/familia.js` (`FAMILIA`) |
| El aspecto de un personaje              | `js/familia.js` (`makeCharacter`, igual que en Lucas Bros.) |
| Añadir un proyecto al menú              | `js/familia.js` (`PROYECTOS`) |
| El paisaje del fondo                    | `js/escenario.js` |
| Colores y tipografías de la página      | `css/estilo.css` |
| El logo y el favicon                    | `herramientas/logo.py` → genera `img/logo.svg` y `img/favicon.svg` |

Los atributos van de 0 a 10.

## Motor

`js/motor/` es una copia del generador de personajes de
[Lucas Bros.](https://github.com/marballorg/lucas-bros) (`2/js/render.js`,
`chargen.js` y la parte de dibujo de `sprites.js`), para que la familia se
vea igual en la web y en el juego.

## Publicación

GitHub Pages desde la rama `main` de `marballorg/marballorg.github.io`,
con el dominio `marball.org` (archivo `CNAME`). Los demás repositorios de
la organización con Pages quedan en `marball.org/<repositorio>/`, por
ejemplo `marball.org/lucas-bros/`.
