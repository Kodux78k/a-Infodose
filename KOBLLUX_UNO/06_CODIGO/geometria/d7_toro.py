#!/usr/bin/env python3
"""D7 — TORO: rosca sagrada real. Toro paramétrico com 7 dobras (giros)."""
import math, os, json

def toro(R=60, r=24, nu=28, nv=14):
    """Retorna lista de anéis; cada anel é uma polilinha do toro."""
    aneis = []
    for i in range(nu):
        u = 2*math.pi*i/nu
        anel = []
        for j in range(nv+1):
            v = 2*math.pi*j/nv
            x = (R + r*math.cos(v))*math.cos(u)
            y = (R + r*math.cos(v))*math.sin(u)
            z = r*math.sin(v)
            anel.append((x, y, z))
        aneis.append(anel)
    return aneis

def proj(p, t=0.5):
    x, y, z = p
    x2 = x*math.cos(t) - z*math.sin(t); z2 = x*math.sin(t) + z*math.cos(t)
    e = 300/(300+z2)
    return x2*e, y*e

def svg():
    aneis = toro()
    linhas = ""
    for anel in aneis:
        pts = " ".join(f"{proj(p)[0]:.1f},{proj(p)[1]:.1f}" for p in anel)
        linhas += f'<polyline points="{pts}" fill="none" stroke="#7c6cff" stroke-width="0.7"/>'
    for j in range(0, 15, 2):
        pts = " ".join(f"{proj(a[j])[0]:.1f},{proj(a[j])[1]:.1f}" for a in aneis)
        linhas += f'<polyline points="{pts}" fill="none" stroke="#38d98a" stroke-width="0.5"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-70 -60 140 115">{linhas}<text x="0" y="52" fill="#cfd8ff" text-anchor="middle" font-size="7" font-family="monospace">7D · TORO — rosca sagrada, 7 giros</text></svg>'

def rosca_7_giros():
    """Os 7 giros do toro = os 7 Selos aplicados ao ciclo de regeneração."""
    selos = ["Verdade","Integridade","Serviço","Louvor","Visão","Compreensão","Prudência"]
    return [{"giro": k+1, "selo": s, "angulo": round(360/7*(k+1), 2)} for k, s in enumerate(selos)]

if __name__ == "__main__":
    os.makedirs("saida", exist_ok=True)
    with open("saida/d7_toro.svg", "w") as f: f.write(svg())
    print(json.dumps({"dimensao": "7D", "solido": "toro", "giros": rosca_7_giros(),
                      "regeneracao": "o ciclo retorna com ganho de complexidade"}, ensure_ascii=False))
