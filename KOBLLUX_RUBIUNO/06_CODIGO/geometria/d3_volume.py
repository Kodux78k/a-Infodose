#!/usr/bin/env python3
"""D3 — VOLUME: cubo real com projeção perspectiva 3D→2D (SVG)."""
import math, json, os

VERT = [(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
ARESTAS = [(i, j) for i in range(8) for j in range(i+1, 8)
           if sum(abs(VERT[i][k]-VERT[j][k]) for k in range(3)) == 2]

def proj(v, ang=math.radians(30), fov=3.5):
    x, y, z = v
    x2 = x*math.cos(ang) - z*math.sin(ang)
    z2 = x*math.sin(ang) + z*math.cos(ang)
    esc = fov / (fov + z2)
    return x2*esc*60, y*esc*60

def svg():
    linhas = "".join(
        f'<line x1="{proj(VERT[i])[0]:.1f}" y1="{proj(VERT[i])[1]:.1f}" '
        f'x2="{proj(VERT[j])[0]:.1f}" y2="{proj(VERT[j])[1]:.1f}" stroke="#7c6cff" stroke-width="1.5"/>'
        for i, j in ARESTAS)
    nos = "".join(f'<circle cx="{proj(v)[0]:.1f}" cy="{proj(v)[1]:.1f}" r="3" fill="#38d98a"/>' for v in VERT)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-110 -110 220 220">{linhas}{nos}<text x="0" y="100" fill="#cfd8ff" text-anchor="middle" font-family="monospace">3D · VOLUME — cubo (8 vértices, 12 arestas)</text></svg>'

if __name__ == "__main__":
    os.makedirs("saida", exist_ok=True)
    with open("saida/d3_volume.svg", "w") as f: f.write(svg())
    print(json.dumps({"dimensao": "3D", "vertices": len(VERT), "arestas": len(ARESTAS), "volume": 8}, ensure_ascii=False))
