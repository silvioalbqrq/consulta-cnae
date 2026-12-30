# Consulta CNAE — Enquadramento no Simples Nacional

Dashboard estático (GitHub Pages) para consultar as subclasses CNAE 2.3 e ver se a atividade permite o Simples Nacional, qual anexo se aplica, se há Fator R e se permite MEI. Tem busca e filtros, exportação CSV, análise local de cartão CNPJ (PDF/imagem/TXT) e simulador de alíquota efetiva. Tudo roda no navegador.

## Números da base

- 1.338 linhas = 1.331 subclasses 2.3 + 9900-8/00 + 6 aliases 2.2 desativados
- OPTANTE 1.097 · AMBÍGUO 125 · VEDADO 110 · DESATIVADA 6
- 18 linhas marcadas `revisar` (motivo manda "validar/verificar") aparecem com o selo **VALIDAR** na tabela, na ficha e no veredito do arquivo

## MEI (Anexo XI, Res. CGSN 140/2018, Tabelas A e B)

- 471 ocupações → **351 CNAEs** (`mei_cnaes.json`), todos presentes na base 2.3
- 340 OPTANTE + 11 AMBÍGUO; 2 exceções aplicadas sobre a regra geral (1220-4/99 fumo, 9700-5/00 diarista)
- Selo MEI na tabela e na ficha (ocupações + ISS no DAS) + filtro "Somente MEI" + CSV com colunas mei/mei_iss/mei_ocupacoes

## Arquivos

- `index.html` — painel (consulta + análise de arquivo + simulador)
- `styles.css` — visual (tokens claro/escuro, sem frameworks)
- `assets/app.js` — lógica da página (busca, filtros, ficha em `<dialog>`, simulador, analisador)
- `logic.js` — lógica pura compartilhada com os testes (extração de CNAE, faixas, veredito)
- `classificacao_simples_23.json/csv` — subclasses classificadas: status + anexos + Fator R + motivo + MEI
- `anexo_subclasses23.json` — extração de `CNAE_Subclasses_2_3_Estrutura_Detalhada.md`
- `cnaes.json` — descrições/notas IBGE (API oficial)
- `mei_cnaes.json` — ocupações MEI (Anexo XI)
- `build_classificacao.py` — motor de classificação (curadoria + regras por divisão)
- `fix_classificacao.py` — adiciona 9900-8/00 e os 6 aliases 2.2
- `mei_update.py` — cruza o Anexo XI, grava `revisar` e reconstrói `dados.js`
- `build_dados.py` — gera `dados.js`
- `build.py` — roda a pipeline completa na ordem correta
- `sw.js` / `site.webmanifest` — PWA/offline (shell em cache; base sob demanda)
- `scripts/test_dados.py` — regressão da base + consistência de versão dos assets

## Build

```bash
python build.py
```

Equivale a `build_classificacao.py` → `fix_classificacao.py` → `mei_update.py` → `build_dados.py`. Rodar só as duas pontas perde MEI, aliases e o campo `revisar`.

## Testes

```bash
node --check logic.js && node --check assets/app.js && node --check sw.js && node --check dados.js
node --test test_logic.mjs
python scripts/test_dados.py
# CI (.github/workflows/ci.yml): os três comandos acima
```

Cobrem extração de CNAE (`0000-0/00`, `00.00-0-00`, 7 dígitos, sem falsos positivos em CNPJ/telefone), teto de R$ 4,8 mi, piso zero e os vereditos (desconhecido, MEI único, múltiplas atividades MEI, vedado e vedado a validar). O `test_dados.py` trava as contagens da base (1.338 linhas, OPTANTE/AMBÍGUO/VEDADO/DESATIVADA, 351 MEI) e a versão única dos assets.

## Versão de cache

A versão dos assets aparece em seis pontos: `<meta name="asset-v">` no `index.html`, URLs `?v=` de `styles.css`, `logic.js`, `dados.js` e `assets/app.js` no HTML e `VERSION` no `sw.js`. `python scripts/test_dados.py` falha se algum divergir. Ao publicar uma nova versão, atualize os seis pontos juntos (os caminhos `pdf.min.js`/`pdf.worker.min.js` no `assets/app.js` usam a mesma versão).

O tema claro/escuro segue o SO (`prefers-color-scheme` + `color-scheme`); a fonte Plus Jakarta Sans é auto-hospedada (licença OFL em `assets/fonts/OFL.txt`).

## Uso local

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000/`. TXT funciona via `file://`; PDF/imagem precisam de HTTP.

## Critérios

Art. 17 e Anexo VI da Res. CGSN 140/2018 (vedado), Anexo VII (ambíguo com declaração), Fator R / multi-anexo (ambíguo), resto optante com anexo I–V (LC 123/147/155, CGSN 140/2018). Ferramenta educacional — não substitui parecer técnico ou assessoria contábil.

**Aviso de vigência (atualizado em 30/12/2026):** o simulador de alíquota efetiva usa a sistemática atual dos Anexos I a V da Resolução CGSN nº 140/2018, válida também em janeiro e fevereiro de 2027 pela Resolução CGSN nº 200/2026 (DAS do bimestre pela tributação em vigor em 31/12/2026, sem apuração nem parcela de IBS/CBS no Simples); a mudança de IBS/CBS começa em 01/03/2027.
