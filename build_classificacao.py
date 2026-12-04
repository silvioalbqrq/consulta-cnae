import json, re, csv, os

BASE = os.path.dirname(os.path.abspath(__file__))
def P(name):
    return os.path.join(BASE, name)

base = json.load(open(P('cnaes.json'), encoding='utf-8'))
byId = {b['id']: b for b in base}
anexo = json.load(open(P('anexo_subclasses23.json'), encoding='utf-8'))

MAP = {
"0111301":{"a":["I"]},"4511101":{"a":["I"]},"4511102":{"a":["I"]},"4511103":{"a":["I"]},
"4512901":{"a":["V"],"fatorR":True},"4530702":{"a":["I"]},"4530703":{"a":["I"]},"4530704":{"a":["I"]},"4530705":{"a":["I"]},
"4530706":{"a":["V"],"fatorR":True},"4541202":{"a":["I"]},"4541206":{"a":["I"]},"4541207":{"a":["I"]},"4542101":{"a":["V"],"fatorR":True},
"4611700":{"a":["V"],"fatorR":True},"4612500":{"a":["V"],"fatorR":True},"4613300":{"a":["V"],"fatorR":True},"4614100":{"a":["V"],"fatorR":True},
"4615000":{"a":["V"],"fatorR":True},"4616800":{"a":["V"],"fatorR":True},"4617600":{"a":["V"],"fatorR":True},
"4618401":{"a":["V"],"fatorR":True},"4618402":{"a":["V"],"fatorR":True},"4619200":{"a":["V"],"fatorR":True},
"4711301":{"a":["I"]},"4711302":{"a":["I"]},"4721102":{"a":["I"]},
"4723700":{"a":["I"]},"4751201":{"a":["I"]},"4751202":{"a":["III"]},
"1113502":{"a":["II"]},
"5611201":{"a":["I"]},"5611203":{"a":["I"]},"5611204":{"a":["I"]},"5620102":{"a":["III"]},
"5811500":{"a":["III"]},"5821200":{"a":["V"],"fatorR":True},"5911101":{"a":["III"]},
"6201501":{"a":["V"],"fatorR":True},"6202300":{"a":["III"],"fatorR":True},"6203100":{"a":["V"],"fatorR":True},"6204000":{"a":["V"],"fatorR":True},
"6209100":{"a":["V"],"fatorR":True},"6311900":{"a":["V"],"fatorR":True},"6319400":{"a":["V"],"fatorR":True},
"6619302":{"a":["III"]},"6619399":{"a":["III","V"],"fatorR":True,"m":"Anexo VII (código ambíguo) - opção aceita com declaração de que não exerce a parte vedada (câmbio/gestão de crédito)"},"6621501":{"a":["V"],"fatorR":True},"6622300":{"a":["III"]},
"3250706":{"a":["III"],"fatorR":True},
"6810201":{"a":["III"]},"6821801":{"a":["III"],"fatorR":True},"6821802":{"a":["III"],"fatorR":True},
"6822600":{"a":["III"],"fatorR":True},"6911701":{"a":["IV"]},
"6920601":{"a":["III"]},"7020400":{"a":["V"],"fatorR":True},
"7111100":{"a":["III"],"fatorR":True},"7112000":{"a":["V"],"fatorR":True},"7311400":{"a":["V"],"fatorR":True},"7320300":{"a":["V"],"fatorR":True},
"7319001":{"a":["III"],"fatorR":True,"m":"Curadoria: montagem de estandes p/ feiras - Anexo III (art. 18, §5º-D, IX)"},
"7319002":{"a":["III"],"m":"Curadoria: promocao de vendas - Anexo III (art. 18, §5º-F; COSIT 13/2022)"},
"7319003":{"a":["III"],"m":"Curadoria: marketing direto - Anexo III (art. 18, §5º-F; COSIT 13/2022)"},
"7319099":{"a":["III"],"m":"Curadoria: publicidade executiva/veiculacao - Anexo III (art. 18, §5º-F c/c art. 17, §2º)"},
"7410202":{"a":["IV","V"],"fatorR":True},"7410203":{"a":["V"],"fatorR":True},"7420001":{"a":["V"],"fatorR":True},"7490101":{"a":["V"],"fatorR":True},
"7500100":{"a":["V"],"fatorR":True},"7711000":{"a":["III"]},"7739099":{"a":["III"]},
"1111901":{"a":["II"]},"1111902":{"a":["II"]},"1113501":{"a":["II"]},
"2092402":{"a":["II"]},"2092403":{"a":["II"]},
"3520401":{"a":["II"]},"3520402":{"a":["III"]},"3530100":{"a":["III"]},
"4921302":{"a":["III"]},"4922103":{"a":["III"]},"5022002":{"a":["III"]},
"6010100":{"a":["III"]},"6021700":{"a":["III"]},
"6621502":{"a":["V"],"fatorR":True},
"7810800":{"a":["III"]},
"3513100":{"vedado":True},"3511500":{"vedado":True},"3512300":{"vedado":True},
"6410700":{"vedado":True},"6421200":{"vedado":True},"6422100":{"vedado":True},"6431000":{"vedado":True},
"8011101":{"a":["IV"]},"8121400":{"a":["IV"]},"8111700":{"a":["IV"]},"8211300":{"a":["III"]},
"8299799":{"a":["V"],"fatorR":True},"8511200":{"a":["III"]},"8531700":{"a":["V"],"fatorR":True},
"8541400":{"a":["III"]},"8599604":{"a":["III"]},"8599699":{"a":["III"]},
"8610101":{"a":["III"]},"8630501":{"a":["III"],"fatorR":True},"8630503":{"a":["III"],"fatorR":True},"8630504":{"a":["III"],"fatorR":True},
"8640201":{"a":["V"],"fatorR":True},"8640202":{"a":["V"],"fatorR":True},"8640204":{"a":["V"],"fatorR":True},
"8640205":{"a":["V"],"fatorR":True},"8640206":{"a":["III","V"],"fatorR":True},"8640207":{"a":["III","V"],"fatorR":True},
"8640208":{"a":["III","V"],"fatorR":True},"8640209":{"a":["III","V"],"fatorR":True},"8640210":{"a":["III"],"fatorR":True},
"8650007":{"a":["V"],"fatorR":True},"8690901":{"a":["III"]},
"9001999":{"a":["III"]},"9313100":{"a":["III"],"fatorR":True},"9329804":{"a":["III"]},
"9501180":{"a":["III"]},"9602501":{"a":["III"]},
"7820500":{"vedado":True},"7830200":{"vedado":True},
"6450600":{"vedado":True},"6470100":{"vedado":True},"6630400":{"vedado":True},
"1220401":{"vedado":True},"2092700":{"vedado":True},
"8411160":{"vedado":True},"9420100":{"vedado":True},"9491000":{"vedado":True},"9492800":{"vedado":True},
}

# Res. CGSN 140/2018: Anexo VI (art. 8º, §1º) impede a opção; Anexo VII (art. 8º, §2º)
# abrange parte impeditiva e parte permitida e exige declaração na opção.
# Red. Res. 143/2018; Anexo VII com acréscimo da Res. 156/2020 e exclusões da Res. 150/2019.
VED_VI = set("""
1220401 1220402 1220403 2092401 2550101 2550102 2910701 3091101 3511501 3511502 3512300 3513100
3514000 4110700 4636202 4912401 4922101 4922102 5310501 6410700 6421200 6422100 6423900 6424701
6424702 6424703 6424704 6431000 6432800 6433600 6434400 6435201 6435202 6435203 6436100 6437900
6438701 6438799 6440900 6450600 6461100 6462000 6463800 6470101 6470102 6470103 6491300 6492100
6499901 6499902 6499903 6499904 6499905 6499999 6511101 6511102 6512000 6520100 6530800 6541300
6542100 6611801 6611802 6611803 6611804 6612601 6612602 6612603 6612604 6612605 6619301 6619303
6619304 6810202 6810203 6911702 6912500 7820500 7830200 8112500 8299704 8411600 8412400 8413200
8421300 8422100 8423000 8424800 8425600 8430200 8550301 9411100 9412001 9412099 9420100 9430800
9491000 9492800 9493600 9499500 9900800
""".split())
AMB_VII = set("""
1113502 4635402 4635403 4635499 4684299 4924800 4929902 4929904 4929999 4950700 5011402 5091202
5099801 5099899 5111100 5112901 5112999 5229001 5229099 6619302 6619399 8299799
""".split())

VED_PREFIX = ("6410","6421","6422","6423","6424","6431","6432","6433","6434","6435","6440","6450","6470","6630",
"8411","8412","8413","8421","8422","8423","8424","8425","9420","9430","9491","9492","9493","9499",
"1220","2092","6010","6021")

def enquadrar(cid, div, desc):
    m = MAP.get(cid)
    if m:
        if m.get("vedado"):
            return False, [], False, "Curadoria: vedação art.17", "curadoria"
        return True, m["a"], bool(m.get("fatorR")), m.get("m", "Curadoria tabela 2026"), "curadoria"
    if any(cid.startswith(p) for p in VED_PREFIX):
        return False, [], False, "Prefixo com vedação típica art.17 (financeiro/adm.pública/associativo/fumo/explosivos/rádio/TV)", "regra"
    d2 = (div or "")[:2]
    U = (desc or "").upper()
    if d2 in ("49","50","51") and cid not in AMB_VII and ("PASSAGEIR" in U or "COLETIVO" in U) and ("INTERMUNICIPAL" in U or "INTERESTADUAL" in U or "INTERNACIONAL" in U):
        return False, [], False, "Transporte intermunicipal/interestadual/internacional de passageiros — vedado", "regra"
    try:
        dn = int(d2)
    except:
        dn = 0
    if 1 <= dn <= 3:
        return True, ["I"], False, "Agro/pecuária/pesca — Anexo I (ou II se industrializar)", "regra"
    if d2 == "33":
        return True, ["III"], False, "Serviços de instalação, reparos e manutenção em geral — Anexo III", "regra"
    if 5 <= dn <= 33:
        if cid.startswith("25501") or cid.startswith("20924") or cid.startswith("12204") or cid.startswith("11119") or cid.startswith("11135"):
            return False, [], False, "Industrial com vedação potencial (armas/explosivos/fumo/bebidas em escala) — validar", "regra"
        return True, ["II"], False, "Indústria — Anexo II", "regra"
    if d2 == "35":
        return False, [], False, "Energia/gás — verificar vedação (ex: 3513-1/00 vedado)", "regra"
    if d2 in ("36","37","38","39"):
        return True, ["III"], False, "Saneamento/resíduos — Anexo III", "regra"
    if 41 <= dn <= 43:
        if cid.startswith("433") or cid.startswith("43991"):
            return True, ["III"], False, "Obras de acabamento/serviços — Anexo III", "regra"
        return True, ["IV"], False, "Construção — Anexo IV (CPP fora do DAS)", "regra"
    if 45 <= dn <= 47:
        if re.match(r"^(45129|4530706|4542101|461)", cid):
            return True, ["V"], True, "Representação/intermediação — Anexo V, pode ir ao III com Fator R", "regra"
        if re.match(r"^(4520|45439)", cid):
            return True, ["III"], False, "Serviço de reparação/manutenção de veículos — Anexo III", "regra"
        return True, ["I"], False, "Comércio — Anexo I", "regra"
    if 49 <= dn <= 53:
        return True, ["III"], False, "Transporte municipal/cargas/logística — Anexo III", "regra"
    if d2 == "55":
        return True, ["III"], False, "Alojamento — Anexo III", "regra"
    if d2 == "56":
        return True, ["I"], False, "Alimentação (bares/restaurantes) — Anexo I", "regra"
    if d2 in ("58","59","60","61","62","63"):
        if re.match(r"^(62015|62031|62040|62091|63119|63194|62012|58212)", cid):
            return True, ["V"], True, "TI/software — V (15,5%), pode ir ao III (6%) com Fator R", "regra"
        return True, ["III"], False, "Comunicação/TI operacional — Anexo III", "regra"
    # shortcut: divisoes 64-66 marcadas em bloco como vedadas; a lista oficial separa Anexo VI (impeditivos)
    # de Anexo VII (ambiguos, opcao aceita com declaracao). Upgrade quando a lista oficial for transcrita.
    if d2 in ("64","65","66"):
        return False, [], False, "Financeiro/seguros — em geral vedado (Res. CGSN 140/2018, Anexo VI); no Anexo VII (ambíguos) a opção exige declaração de que não exerce a parte vedada — ex.: 6619-3/99", "regra"
    if d2 == "68":
        return True, ["III"], False, "Imobiliárias — Anexo III", "regra"
    if d2 == "69":
        if cid.startswith("69117"):
            return True, ["IV"], False, "Advocacia — Anexo IV", "regra"
        return True, ["III"], False, "Contabilidade e afins — Anexo III", "regra"
    if d2 in ("70","71","72","73","74","75"):
        return True, ["V"], True, "Serviço intelectual/técnico — V, pode ir ao III com Fator R", "regra"
    if d2 in ("77","78","79","80","81","82"):
        if re.match(r"^(78108|78205|78302)", cid):
            return False, [], False, "Cessão de mão de obra — vedado", "regra"
        if re.match(r"^(80111|81214|81117|81290)", cid):
            return True, ["IV"], False, "Vigilância/limpeza — Anexo IV", "regra"
        return True, ["III"], False, "Serviços de apoio — Anexo III", "regra"
    if d2 == "85":
        return True, ["III"], False, "Educação — Anexo III (superior pode cair em V, validar)", "regra"
    if d2 == "86":
        return True, ["V"], True, "Saúde — V com Fator R (pode ir ao III)", "regra"
    if d2 in ("87","88","90","91","92","93","95","96"):
        if d2 == "92":
            return False, [], False, "Jogos de azar/apostas — vedado na prática", "regra"
        return True, ["III"], False, "Serviços pessoais/cultura/esporte/reparação — Anexo III", "regra"
    if d2 == "94":
        return False, [], False, "Entidades associativas — vedado", "regra"
    if d2 in ("97","99"):
        return False, [], False, "Serviços domésticos/organismos internacionais — vedado", "regra"
    return True, ["?"], False, "Sem regra específica — validar art.17/18", "regra"

def digits(s):
    return re.sub(r"\D", "", s)

def base_legal(status, anexos, fr):
    if status == "DESATIVADA":
        return "CNAE 2.2 desativado (IBGE/Concla) - usar o correspondente 2.3"
    if status == "VEDADO":
        return "LC 123/2006, art. 17 - atividade impeditiva (sem anexo)"
    anx = [a for a in (anexos or "").split(",") if a]
    if fr or len(anx) > 1:
        if "III" in anx:
            return "LC 123/2006, art. 18, §§5º-I/5º-J/5º-M - Fator R define III ou V (folha ÷ receita ≷ 28%)"
        if set(anx) == {"IV", "V"}:
            return "LC 123/2006, art. 18, §§5º-C/5º-I - validar enquadramento (Fator R)"
        return "LC 123/2006, art. 18, §5º-I + §5º-J - Anexo V; com Fator R ≥ 28% vai ao III"
    if anx == ["I"]:
        return "LC 123/2006, art. 18, §4º, I + Anexo I (comercio)"
    if anx == ["II"]:
        return "LC 123/2006, art. 18, §4º, II e §5º + Anexo II (industria)"
    if anx == ["III"]:
        return "LC 123/2006, art. 18, §§5º-B/5º-D/5º-E/5º-F (inclui regra residual do §5º-F c/c art. 17, §2º) + Anexo III"
    if anx == ["IV"]:
        return "LC 123/2006, art. 18, §5º-C + Anexo IV (CPP fora do DAS)"
    if anx == ["V"]:
        return "LC 123/2006, art. 18, §5º-I + Anexo V"
    return "LC 123/2006, arts. 17/18 - validar enquadramento"

out = []
for a in anexo:
    cid = digits(a["cnae"])
    b = byId.get(cid, {})
    div = b.get("div", "")
    desc = a["desc"]
    perm, anexos, fr, motivo, origem = enquadrar(cid, div, desc)
    if cid in VED_VI:
        status, anexos, fr = "VEDADO", [], False
        motivo, origem = "Anexo VI da Res. CGSN 140/2018 - CNAE impeditivo", "anexo-VI"
    elif cid in AMB_VII:
        status = "AMBIGUO"
        motivo, origem = "Anexo VII - abrange parte impeditiva e parte permitida; exige declaração na opção", "anexo-VII"
    elif not perm:
        status = "VEDADO"
    elif fr or len(anexos) > 1 or "?" in anexos:
        status = "AMBIGUO"
    else:
        status = "OPTANTE"
    base = base_legal(status, ",".join(anexos), fr)
    if re.match(r"^(4520|45439)", cid):
        base = "LC 123/2006, art. 18, §5º-B, IX + Anexo III (reparos e manutenção em geral)"
    elif cid.startswith("33"):
        base = "LC 123/2006, art. 18, §5º-B, IX + Anexo III (instalação, reparos e manutenção em geral)"
    elif cid == "3250706":
        base = "LC 123/2006, art. 18, §5º-D, XIV e §5º-M, II + Anexo III (Fator R define III ou V)"
    elif cid in ("6822600", "9313100", "7319001", "6202300"):
        base = "LC 123/2006, art. 18, §5º-D e §5º-M, II + Anexo III (Fator R define III ou V)"
    elif cid in ("8630501", "8630503"):
        base = "LC 123/2006, art. 18, §5º-B, XIX e §5º-M, I + Anexo III (Fator R define III ou V)"
    elif cid == "6619399":
        base = "LC 123/2006, art. 18, §5º-I e §5º-J (Fator R: ≥ 28% → Anexo III; senão Anexo V)"
    if cid in VED_VI:
        base = "Res. CGSN 140/2018, Anexo VI (art. 8º, §1º) - CNAE impeditivo (sem anexo)"
    elif cid in AMB_VII:
        base = "Res. CGSN 140/2018, Anexo VII (art. 8º, §2º) - declarar que não exerce a parte impeditiva; " + base
    out.append({
        "cnae": a["cnae"], "id": cid, "descricao": desc, "divisao": div,
        "status": status, "anexos": ",".join(anexos),
        "fatorR": "SIM" if fr else "NAO",
        "motivo": motivo, "origem": origem,
        "base": base,
    })

json.dump(out, open(P("classificacao_simples_23.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
with open(P("classificacao_simples_23.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["cnae","id","descricao","divisao","status","anexos","fatorR","motivo","origem","base"])
    w.writeheader()
    w.writerows(out)

from collections import Counter
c = Counter(x["status"] for x in out)
print("TOTAL", len(out), dict(c))
print("VEDADOS:", sum(1 for x in out if x["status"]=="VEDADO"))
print("AMBIGUOS:", sum(1 for x in out if x["status"]=="AMBIGUO"))
# top divisoes vedadas
vd = Counter(x["divisao"] for x in out if x["status"]=="VEDADO")
print("ved por divisao", vd.most_common(12))
am = Counter(x["divisao"] for x in out if x["status"]=="AMBIGUO")
print("amb por divisao", am.most_common(12))
# exemplos
for x in out:
    if x["cnae"] in ("4723-7/00","6201-5/01","6911-7/01","3513-1/00","7810-8/00"):
        print(x["cnae"], x["status"], x["anexos"])
