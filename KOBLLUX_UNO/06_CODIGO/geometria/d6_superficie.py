#!/usr/bin/env python3
"""D6 — SUPERFÍCIE: malha paramétrica real z = sin(x)cos(y), curvas de nível SVG."""
import math, os, json

def malha(n=24, ext=math.pi):
    linhas = ""
    for i in range(n+1):
        x = -ext + 2*ext*i/n
        pts = []
        for j in range(n+1):
            y = -ext + 2*ext*j/n
            z = math.sin(x)*math.cos(y)
            pts.append(f"{x*28:.1f},{-z*30:.1f}")
        linhas += f'<polyline points="{" ".join(pts)}" fill="none" stroke="#3a3a6e" stroke-width="0.5"/>'
    for j in range(0, n+1, 3):
        y = -ext + 2*ext*j/n
        pts = []
        for i in range(n+1):
            x = -ext + 2*ext*i/n
            z = math.sin(x)*math.cos(y)
            pts.append(f"{x*28:.1f},{-z*30:.1f}")
        linhas += f'<polyline points="{" ".join(pts)}" fill="none" stroke="#7c6cff" stroke-width="0.7"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -70 200 120">{linhas}<text x="0" y="52" fill="#cfd8ff" text-anchor="middle" font-size="7" font-family="monospace">6D · SUPERFÍCIE — z = sin(x)·cos(y)</text></svg>'

if __name__ == "__main__":
    os.makedirs("saida", exist_ok=True)
    with open("saida/d6_superficie.svg", "w") as f: f.write(malha())
    print(json.dumps({"dimensao": "6D", "funcao": "z=sin(x)cos(y)",
                      "pontos_malha": 25*25, "interconexao": "malha completa"}, ensure_ascii=False))
