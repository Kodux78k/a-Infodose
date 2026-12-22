#!/usr/bin/env python3
"""D4 — TEMPO: motor de ciclos real. Fases 3-6-9 + calendário gregoriano."""
import datetime, json

SELOS = ["Verdade", "Integridade", "Serviço", "Louvor", "Visão", "Compreensão", "Prudência"]

def fase_369(d=None):
    """Retorna a fase trinitária do dia: 3=Mente(início), 6=Corpo(meio), 9=Alma(conclusão)."""
    d = d or datetime.date.today()
    return 3 + 3*((d.day - 1) % 3)   # ciclo de 3 dias: 3, 6, 9

def selo_do_dia(d=None):
    d = d or datetime.date.today()
    return SELOS[(d.timetuple().tm_yday - 1) % 7]

def calendario(ano=None):
    ano = ano or datetime.date.today().year
    return {
        "ano": ano,
        "bissexto": (ano % 4 == 0 and ano % 100 != 0) or ano % 400 == 0,
        "dias_ano": 366 if ((ano % 4 == 0 and ano % 100 != 0) or ano % 400 == 0) else 365,
        "referencia": "Calendário Gregoriano (1582, Papa Gregório XIII)",
        "pre_crista": ["Egípcio 365d", "Babilônico lunissolar", "Hebraico lunissolar", "Juliano 46 a.C."]
    }

def proxima_convergencia(d=None):
    """Próxima data cuja fase 369 == 9 (conclusão) e cujo selo é Verdade (1º selo)."""
    d = d or datetime.date.today()
    cur = d
    for _ in range(800):
        if fase_369(cur) == 9 and selo_do_dia(cur) == "Verdade":
            return cur.isoformat()
        cur += datetime.timedelta(days=1)
    return None

if __name__ == "__main__":
    hoje = datetime.date.today()
    print(json.dumps({
        "dimensao": "4D", "hoje": hoje.isoformat(),
        "fase_369": fase_369(hoje), "selo_do_dia": selo_do_dia(hoje),
        "calendario": calendario(hoje.year),
        "proxima_convergencia_passado_futuro": proxima_convergencia(hoje)
    }, ensure_ascii=False))
