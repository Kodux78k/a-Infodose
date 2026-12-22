#!/usr/bin/env python3
"""D1 — LINHA: o fundamento. Gera SVG real + JSON das extremidades."""
import json, os

def gerar(p0=(-100, 0), p1=(100, 0), passos=7):
    xs = [p0[0] + (p1[0]-p0[0])*i/passos for i in range(passos+1)]
    return {"dimensao": "1D", "pontos": [[round(x,3), p0[1]] for x in xs],
            "comprimento": abs(p1[0]-p0[0]), "segmentos": passos}

def svg(p0=(-100, 0), p1=(100, 0)):
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="-120 -60 240 120">
<line x1="{p0[0]}" y1="{p0[1]}" x2="{p1[0]}" y2="{p1[1]}" stroke="#7c6cff" stroke-width="2"/>
<circle cx="{p0[0]}" cy="{p0[1]}" r="4" fill="#38d98a"/><circle cx="{p1[0]}" cy="{p1[1]}" r="4" fill="#38d98a"/>
<text x="0" y="-10" fill="#cfd8ff" text-anchor="middle" font-family="monospace">1D · LINHA — o fundamento</text></svg>"""

if __name__ == "__main__":
    d = gerar()
    os.makedirs("saida", exist_ok=True)
    with open("saida/d1_linha.svg", "w") as f: f.write(svg())
    print(json.dumps(d, ensure_ascii=False))
