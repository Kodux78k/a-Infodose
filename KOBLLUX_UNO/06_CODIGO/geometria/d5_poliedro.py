#!/usr/bin/env python3
"""D5 — POLIEDRO: dodecaedro real (20 vértices, razão áurea), projeção 3D→2D."""
import math, json, os

PHI = (1 + math.sqrt(5)) / 2
VERT = []
for a in (-1, 1):
    for b in (-1, 1):
        for c in (-1, 1):
            VERT.append((a, b, c))                                   # 8
for a in (-1/PHI, 1/PHI):
    for b in (-PHI, PHI):
        VERT += [(0, a, b), (a, b, 0), (b, 0, a)]                    # 12
CARAS = 12

def proj(v, t=0.6):
    x, y, z = v
    x2 = x*math.cos(t) - z*math.sin(t); z2 = x*math.sin(t) + z*math.cos(t)
    e = 4.5/(4.5+z2)
    return x2*e*45, y*e*45

def vizinhos(i):
    d = lambda p, q: math.dist(p, q)
    ds = sorted({round(d(VERT[i], v), 3) for v in VERT})[1]
    return [j for j in range(20) if j != i and round(d(VERT[i], VERT[j]), 3) == ds]

def svg():
    linhas = ""
    feito = set()
    for i in range(20):
        for j in vizinhos(i):
            if (j, i) in feito: continue
            feito.add((i, j))
            a, b = proj(VERT[i]), proj(VERT[j])
            linhas += f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#7c6cff" stroke-width="0.9"/>'
    nos = "".join(f'<circle cx="{proj(v)[0]:.1f}" cy="{proj(v)[1]:.1f}" r="2" fill="#38d98a"/>' for v in VERT)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-90 -90 180 180">{linhas}{nos}<text x="0" y="86" fill="#cfd8ff" text-anchor="middle" font-size="7" font-family="monospace">5D · POLIEDRO — dodecaedro (φ = {PHI:.4f})</text></svg>'

if __name__ == "__main__":
    os.makedirs("saida", exist_ok=True)
    with open("saida/d5_poliedro.svg", "w") as f: f.write(svg())
    print(json.dumps({"dimensao": "5D", "solido": "dodecaedro", "vertices": 20,
                      "arestas": 30, "caras": CARAS, "phi": round(PHI, 6)}, ensure_ascii=False))
