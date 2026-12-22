#!/usr/bin/env python3
"""D2 — PLANO: eixos x,y + grade. Gera SVG e lista de coordenadas reais."""
import json, os

def grade(n=8, tam=200):
    pts = [[x, y] for x in range(-n//2, n//2+1) for y in range(-n//2, n//2+1)]
    passo = tam / n
    return {"dimensao": "2D", "pontos": pts, "passo": passo, "area": tam*tam}

def svg(n=8, tam=200):
    meio = tam/2; passo = tam/n
    linhas = ""
    for i in range(n+1):
        pos = -meio + i*passo
        linhas += f'<line x1="{pos}" y1="{-meio}" x2="{pos}" y2="{meio}" stroke="#232345" stroke-width="0.5"/>'
        linhas += f'<line x1="{-meio}" y1="{pos}" x2="{meio}" y2="{pos}" stroke="#232345" stroke-width="0.5"/>'
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-meio-20} {-meio-30} {tam+40} {tam+60}">
{linhas}<line x1="{-meio}" y1="0" x2="{meio}" y2="0" stroke="#7c6cff" stroke-width="1.5"/>
<line x1="0" y1="{-meio}" x2="0" y2="{meio}" stroke="#7c6cff" stroke-width="1.5"/>
<text x="0" y="{meio+24}" fill="#cfd8ff" text-anchor="middle" font-family="monospace">2D · PLANO — (x, y)</text></svg>"""

if __name__ == "__main__":
    os.makedirs("saida", exist_ok=True)
    with open("saida/d2_plano.svg", "w") as f: f.write(svg())
    print(json.dumps(grade(), ensure_ascii=False))
