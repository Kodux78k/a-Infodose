#!/usr/bin/env python3
"""D10 — HIPERESFERA: 3-esfera (S³) real. Wireframe por dupla rotação + projeção estereográfica."""
import math, os, json

def s3_wire(nu=14, nv=10):
    """Aros latitudinais e longitudinais da 3-esfera embutida em R⁴."""
    aros = []
    for i in range(nu):
        psi = math.pi*i/nu            # latitude em S³
        anel = []
        for j in range(nv*2+1):
            teta = 2*math.pi*j/(nv*2)
            # S³ parametrizada: (cosψ, sinψ·cosθ, sinψ·sinθ·cosφ, ...) — anel fixando φ=ψ gera curva real
            x = math.cos(psi)
            y = math.sin(psi)*math.cos(teta)
            z = math.sin(psi)*math.sin(teta)
            w = math.sin(psi)*math.cos(teta + psi)   # desloco em w: evidencia a 4ª dimensão
            anel.append((x, y, z, w))
        aros.append(anel)
    return aros

def rot(p, t):
    x, y, z, w = p
    c, s = math.cos(t), math.sin(t)
    return (x*c - w*s, y, z, x*s + w*c)          # rotação no plano xw

def estereografica(p, k=1.1):
    x, y, z, w = p
    f = 2*k / (k - w)                              # projeção a partir do polo w=+k
    return x*f*38, y*f*38

def svg(t=0.5):
    partes = ""
    for anel in s3_wire():
        pts = " ".join(f"{estereografica(rot(p, t))[0]:.1f},{estereografica(rot(p, t))[1]:.1f}" for p in anel)
        partes += f'<polyline points="{pts}" fill="none" stroke="#7c6cff" stroke-width="0.6"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-85 -70 170 135">{partes}<text x="0" y="60" fill="#cfd8ff" text-anchor="middle" font-size="7" font-family="monospace">10D · HIPERESFERA — S³ (unificação)</text></svg>'

if __name__ == "__main__":
    os.makedirs("saida", exist_ok=True)
    with open("saida/d10_hiperesfera.svg", "w") as f: f.write(svg())
    print(json.dumps({"dimensao": "10D", "variedade": "S³ (3-esfera)",
                      "unificacao": "todas as possibilidades convergem numa esfera 4D"}, ensure_ascii=False))
