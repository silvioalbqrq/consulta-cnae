# -*- coding: utf-8 -*-
"""Regressao da base CNAE (dados.js) + consistencia de versao dos assets.

Uso: python scripts/test_dados.py
"""
from __future__ import annotations

import json
import os
import re
import sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
falhas = []


def checar(cond, msg):
    if cond:
        print(f"  ok  {msg}")
    else:
        falhas.append(msg)
        print(f"  FALHA  {msg}")


def ler_rel(nome):
    with open(os.path.join(REPO, nome), encoding="utf-8") as fh:
        return fh.read()


def carregar_base():
    texto = ler_rel("dados.js")
    ini = texto.index("[")
    dados, _ = json.JSONDecoder().raw_decode(texto[ini:])
    return dados


def main() -> int:
    dados = carregar_base()
    html = ler_rel("index.html")
    sw = ler_rel("sw.js")

    print("Base CNAE (dados.js)")
    checar(len(dados) == 1338, f"linhas: {len(dados)} (esperado 1338)")
    ids = [r["id"] for r in dados]
    checar(len(set(ids)) == len(ids), "ids sem duplicados")

    contagem = {}
    for r in dados:
        contagem[r["status"]] = contagem.get(r["status"], 0) + 1
    checar(contagem.get("OPTANTE") == 1097, f"OPTANTE: {contagem.get('OPTANTE')} (esperado 1097)")
    checar(contagem.get("AMBIGUO") == 125, f"AMBIGUO: {contagem.get('AMBIGUO')} (esperado 125)")
    checar(contagem.get("VEDADO") == 110, f"VEDADO: {contagem.get('VEDADO')} (esperado 110)")
    checar(contagem.get("DESATIVADA") == 6, f"DESATIVADA: {contagem.get('DESATIVADA')} (esperado 6)")

    campos_ok = all(
        all(k in r for k in ("cnae", "id", "descricao", "divisao", "status"))
        and r["descricao"].strip()
        and r["status"] in ("OPTANTE", "AMBIGUO", "VEDADO", "DESATIVADA")
        for r in dados
    )
    checar(campos_ok, "todos os registros com campos essenciais validos")

    ids_ok = all(r["id"] == re.sub(r"\D", "", r["cnae"]) for r in dados)
    checar(ids_ok, "id == CNAE sem pontuacao em todos os registros")

    mei = sum(1 for r in dados if r.get("mei") == "SIM")
    checar(mei == 351, f"MEI SIM: {mei} (esperado 351)")

    print("Casos de referencia (painel 'Como ler o dashboard')")
    por_id = {r["id"]: r for r in dados}
    casos = [
        ("4723700", "OPTANTE", "I"),
        ("6201501", "AMBIGUO", None),
        ("6911701", "OPTANTE", "IV"),
        ("3513100", "VEDADO", ""),
        ("7319099", "OPTANTE", "III"),
    ]
    for cid, status, anexo in casos:
        r = por_id.get(cid)
        achou = bool(r) and r["status"] == status and (anexo is None or (r.get("anexos") or "") == anexo)
        checar(achou, f"{cid}: {status} anexo {anexo} (obtido {r.get('status') if r else None}/{r.get('anexos') if r else None})")

    print("Versao dos assets")
    def grupo(padrao, texto):
        m = re.search(padrao, texto)
        return m.group(1) if m else None

    versoes = {
        "meta": grupo(r'<meta name="asset-v" content="([\w.-]+)"', html),
        "css": grupo(r"styles\.css\?v=([\w.-]+)", html),
        "logic": grupo(r"logic\.js\?v=([\w.-]+)", html),
        "dados": grupo(r"dados\.js\?v=([\w.-]+)", html),
        "app": grupo(r"assets/app\.js\?v=([\w.-]+)", html),
        "sw": grupo(r'const VERSION = "([\w.-]+)"', sw),
    }
    valores = set(versoes.values())
    checar(all(valores) and len(valores) == 1 and None not in valores,
           f"versao unica nos assets ({versoes})")

    if falhas:
        print(f"\n{len(falhas)} falha(s).")
        return 1
    print("\nTudo certo.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
