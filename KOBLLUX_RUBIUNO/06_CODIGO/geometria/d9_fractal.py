#!/usr/bin/env python3
"""D9 — FRACTAL: conjunto de Mandelbrot real, renderizado em PGM (stdlib)."""
import os, json

def mandelbrot(larg=96, alt=64, max_iter=48, x0=-2.2, x1=0.8, y0=-1.2, y1=1.2):
    grade = []
    for j in range(alt):
        linha = []
        for i in range(larg):
            cx = x0 + (x1-x0)*i/(larg-1)
            cy = y0 + (y1-y0)*j/(alt-1)
            zx = zy = 0.0; n = 0
            while zx*zx + zy*zy <= 4.0 and n < max_iter:
                zx, zy = zx*zx - zy*zy + cx, 2*zx*zy + cy
                n += 1
            linha.append(n)
        grade.append(linha)
    return grade

def pgm(grade, path):
    alt, larg = len(grade), len(grade[0])
    with open(path, "w") as f:
        f.write(f"P2\n{larg} {alt}\n{max(max(r) for r in grade)}\n")
        for r in grade:
            f.write(" ".join(map(str, r)) + "\n")

def svg(grade, esc=4):
    alt, larg = len(grade), len(grade[0])
    mx = max(max(r) for r in grade)
    rects = ""
    for j in range(alt):
        for i in range(larg):
            v = grade[j][i]
            if v >= mx: continue
            sombra = int(255 * (1 - v/mx))
            cor = f"#{sombra:02x}{sombra:02x}{min(255, sombra+60):02x}"
            rects += f'<rect x="{i*esc}" y="{j*esc}" width="{esc}" height="{esc}" fill="{cor}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {larg*esc} {alt*esc}">{rects}<text x="{larg*esc/2}" y="{alt*esc+14}" fill="#cfd8ff" text-anchor="middle" font-size="10" font-family="monospace">9D · FRACTAL — Mandelbrot (z ← z² + c)</text></svg>'

if __name__ == "__main__":
    os.makedirs("saida", exist_ok=True)
    g = mandelbrot()
    pgm(g, "saida/d9_fractal.pgm")
    with open("saida/d9_fractal.svg", "w") as f: f.write(svg(g))
    print(json.dumps({"dimensao": "9D", "fractal": "Mandelbrot", "iteracoes": 48,
                      "autossimilaridade": "padrões se repetem em toda escala"}, ensure_ascii=False))
