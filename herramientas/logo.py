"""Genera img/logo.svg e img/favicon.svg (sin fondo) (pixel art 26x26): la familia asomando por encima
de un escudo con las iniciales MB. Uso: python3 herramientas/logo.py"""
from pathlib import Path

N = 26
COL = {
    'K': '#1c1228', 'd': '#1e2a6a', 'D': '#3a4ab0', 'W': '#e8e8ff',
    'Y': '#ffd860', 'y': '#0c1236', 'P': '#ff6f91', 'p': '#0c1236',
    's': '#fdd2ac', 'n': '#2a2230', 'h': '#5a3218', 'e': '#241838', 'b': '#3a1e10', 'L': '#a8d8ff',
    'c': '#4cb4f8', 'C': '#8cd4ff', 'g': '#58c040',
}
g = [['.'] * N for _ in range(N)]

def put(x, y, c):
    if 0 <= x < N and 0 <= y < N:
        g[y][x] = c

# --- escudo ---
for y in range(7, N):
    # se estrecha hacia la punta en las últimas filas
    m = max(0, y - 17)
    for x in range(1 + m, N - 1 - m):
        borde = x in (1 + m, N - 2 - m) or y in (7, N - 1) or (m and x in (2 + m - 1, N - 3 - m + 1))
        put(x, y, 'W' if borde else 'd')
    if m:
        put(1 + m, y, 'W'); put(N - 2 - m, y, 'W')
for x in range(2, N - 2):
    put(x, 8, 'D')  # brillo de arriba

# --- iniciales MB con sombra ---
M = ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"]
B = ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."]
def letra(rej, x0, y0, c, sombra):
    for j, fila in enumerate(rej):
        for i, ch in enumerate(fila):
            if ch == '#':
                put(x0 + i + 1, y0 + j + 1, sombra)
    for j, fila in enumerate(rej):
        for i, ch in enumerate(fila):
            if ch == '#':
                put(x0 + i, y0 + j, c)
letra(M, 7, 12, 'Y', 'y')
letra(B, 14, 12, 'P', 'p')

# --- la familia asomando por encima del escudo, de mayor a menor ---
CABEZAS = [
    (0, 1, [".nnn.", "nnnnn", "nsssn", "nesen", "nsssn", "nsssn"]),   # Cristina
    (6, 1, [".hhh.", "hhhhh", "sssss", "LeLeL", "sssss", ".sss."]),   # Cleto (gafas)
    (12, 1, [".hh.", "hhhh", "hsss", "sese", "ssss", ".ss."]),        # Lucas (el más alto de los tres)
    (17, 2, [".hh.", "hhhh", "sese", "ssss", ".ss."]),                # Cleto
    (22, 3, [".hh.", "hhhh", "sese", ".ss."]),                        # Diego
]
for x0, y0, rej in CABEZAS:
    for j, fila in enumerate(rej):
        for i, ch in enumerate(fila):
            if ch != '.':
                put(x0 + i, y0 + j, ch)

rects = []
# fondo: cielo (dos tonos) como en la pantalla de selección
for y in range(-1, N + 1):
    rects.append(f'<rect x="-1" y="{y}" width="{N + 2}" height="1" fill="{COL["C"] if y < 4 else COL["c"]}"/>')
for y in range(N):
    for x in range(N):
        c = g[y][x]
        if c != '.':
            rects.append(f'<rect x="{x}" y="{y}" width="1" height="1" fill="{COL[c]}"/>')
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 {N + 2} {N + 2}" '
       f'shape-rendering="crispEdges">' + ''.join(rects) + '</svg>\n')
img = Path(__file__).resolve().parent.parent / 'img'
img.joinpath('logo.svg').write_text(svg)
# favicon: el mismo dibujo, sin el cielo de fondo
sin_fondo = [r for r in rects if 'x="-1"' not in r]
img.joinpath('favicon.svg').write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N} {N}" '
    f'shape-rendering="crispEdges">' + ''.join(sin_fondo) + '</svg>\n')
print('\n'.join(''.join(r) for r in g))
