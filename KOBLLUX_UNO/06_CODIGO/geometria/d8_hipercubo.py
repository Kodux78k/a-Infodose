#!/usr/bin/env python3
"""D8 — HIPERCUBO: tesserato real. Rotação 4D (plano xw) + projeção 4D→2D."""
import math, os, json

VERT4 = [(a, b, c, d) for a in (-1,1) for b in (-1,1) for c in (-1,1) for d in (-1,1)]
def arestas4():
    return [(i, j) for i in range(16) for j in range(i+1, 16)
            if sum(abs(VERT4[i][k]-VERT4[j][k]) for k in range(4)) == 2]

def rot4(p, t, plano="xw"):
    x, y, z, w = p
    c, s = math.cos(t), math.sin(t)
    if plano == "xw": return (x*c - w*s, y, z, x*s + w*c)
    if plano == "yz": return (x, y*c - z*s, y*s + z*c, w)
    return p

def proj2(p, dist=3.0):
    x, y, z, w = p
    for d in (w, z):
        e = dist/(dist - d)
        x, y = x*e, y*e
    return x*55, y*55

def svg(t=0.6):
    linhas = ""
    for i, j in arestas4():
        a, b = proj2(rot4(VERT4[i], t)), proj2(rot4(VERT4[j], t))
        linhas += f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#7c6cff" stroke-width="1"/>'
    nos = "".join(f'<circle cx="{proj2(rot4(v,t))[0]:.1f}" cy="{proj2(rot4(v,t))[1]:.1f}" r="2.5" fill="#38d98a"/>' for v in VERT4)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-75 -75 150 150">{linhas}{nos}<text x="0" y="70" fill="#cfd8ff" text-anchor="middle" font-size="7" font-family="monospace">8D · HIPERCUBO — tesserato (16 células, 32 arestas)</text></svg>'

if __name__ == "__main__":
    os.makedirs("saida", exist_ok=True)
    with open("saida/d8_hipercubo.svg", "w") as f: f.write(svg())
    print(json.dumps({"dimensao": "8D", "solido": "tesserato", "vertices": 16,
                      "arestas": 32, "celulas_cubicas": 8, "rotacao": "plano xw"}, ensure_ascii=False))
