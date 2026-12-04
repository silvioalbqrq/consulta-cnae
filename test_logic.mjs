import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const L = require("./logic.js");

const row = (cnae, x) => ({ cnae, x });

test("extrai CNAE no formato com barra (padrão da tabela)", () => {
  assert.deepEqual(L.extractCnaes("6201-5/01").map(c => c.raw), ["6201501"]);
  assert.deepEqual(L.extractCnaes("47.11-3-01").map(c => c.raw), ["4711301"]);
  assert.deepEqual(L.extractCnaes("4711301").map(c => c.raw), ["4711301"]);
});

test("extrai vários códigos e ignora CNPJ/telefone", () => {
  const txt = "66.576.500/0001-84 60.035-130 (85) 8416-3096 45.30-7-05";
  assert.deepEqual(L.extractCnaes(txt).map(c => c.raw), ["4530705"]);
});

test("CNAE com mais de 7 dígitos usa os 7 primeiros", () => {
  const valido = (c) => c === "9511800" || c === "4751201";
  // 951180001 (8 dígitos) -> 9511800
  assert.deepEqual(
    L.extractCnaes("951180001 - Reparação de computadores", valido).map(c => c.raw),
    ["9511800"]
  );
  // vários códigos de 8 dígitos; só os que existem na base são retornados
  assert.deepEqual(
    L.extractCnaes("951180001 475120101 99999999", valido).map(c => c.raw),
    ["9511800", "4751201"]
  );
});

test("rateFor respeita o teto de R$ 4,8 mi e o piso zero", () => {
  assert.equal(L.rateFor("III", 5000000), null);
  assert.equal(L.rateFor("III", 0).ef, 0);
  assert.ok(Math.abs(L.rateFor("III", 4800000).ef - 19.5) < 0.01);
});

test("veredito de código desconhecido é inconclusivo", () => {
  const v = L.verdictFor([row("9999999", undefined)]);
  assert.equal(v.cls, "warn");
  assert.match(v.txt, /INCONCLUSIVO/);
  assert.match(v.meiTxt, /não confirmado/);
});

test("MEI só é confirmado com uma única atividade", () => {
  const mei = { status: "OPTANTE", anexos: "I", fatorR: "NAO", mei: "SIM" };
  const one = L.verdictFor([row("0121101", mei)]);
  assert.match(one.meiTxt, /PODE SER MEI/);
  const two = L.verdictFor([row("0121101", mei), row("0159801", mei)]);
  assert.doesNotMatch(two.meiTxt, /PODE SER MEI/);
  assert.match(two.meiTxt, /única ocupação/);
});

test("vedado impede a opção; vedado a validar pede confirmação", () => {
  const v = L.verdictFor([row("3513100", { status: "VEDADO", anexos: "", fatorR: "NAO", mei: "" })]);
  assert.equal(v.cls, "no");
  assert.match(v.txt, /IMPEDIDA/);
  const rev = L.verdictFor([row("3511500", { status: "VEDADO", anexos: "", fatorR: "NAO", mei: "", revisar: true })]);
  assert.equal(rev.cls, "warn");
  assert.match(rev.txt, /A CONFIRMAR/);
});

test("ambíguo sem anexo definido não vira Anexo V", () => {
  const v = L.verdictFor([row("8430200", { status: "AMBIGUO", anexos: "?", fatorR: "NAO", mei: "" })]);
  assert.equal(v.cls, "warn");
  assert.match(v.txt, /sem anexo definido/);
  assert.doesNotMatch(v.txt, /Anexo V/);
});

test("código 2.2 desativado e optante a validar pedem confirmação", () => {
  const des = L.verdictFor([row("1610201", { status: "DESATIVADA", anexos: "", fatorR: "NAO", mei: "" })]);
  assert.equal(des.cls, "warn");
  assert.match(des.txt, /DESATIVADO/);
  const rev = L.verdictFor([row("8512100", { status: "OPTANTE", anexos: "III", fatorR: "NAO", mei: "", revisar: true })]);
  assert.equal(rev.cls, "warn");
  assert.match(rev.txt, /VALIDAR/);
});

test("reparação e manutenção de veículos é Anexo III (não I)", () => {
  const fs = require("node:fs");
  const cls = JSON.parse(fs.readFileSync(new URL("./classificacao_simples_23.json", import.meta.url), "utf8"));
  const byId = Object.fromEntries(cls.map(x => [x.id, x]));
  for (const id of ["4520001", "4520002", "4520003", "4520004", "4520005", "4520006", "4520007", "4520008", "4543900"]) {
    assert.equal(byId[id].anexos, "III", id);
  }
  assert.equal(byId["4530703"].anexos, "I", "comércio de peças continua no Anexo I");
});

test("Anexos VI e VII da Res. CGSN 140/2018", () => {
  const fs = require("node:fs");
  const cls = JSON.parse(fs.readFileSync(new URL("./classificacao_simples_23.json", import.meta.url), "utf8"));
  const byId = Object.fromEntries(cls.map(x => [x.id, x]));
  for (const id of ["4110700", "6810202", "6810203", "4636202", "6911702", "6912500", "8112500", "8299704", "8430200", "8550301", "2910701"]) {
    assert.equal(byId[id].status, "VEDADO", id + " está no Anexo VI");
  }
  for (const id of ["6619302", "6619399", "4924800", "4929902", "5091202", "5111100", "8299799", "4635402", "1113502"]) {
    assert.equal(byId[id].status, "AMBIGUO", id + " está no Anexo VII");
  }
  // fora dos Anexos VI/VII: a lei não veda (art. 17, VI e X, "c")
  for (const [id, anexo] of [["1111901", "II"], ["1113501", "II"], ["4921302", "III"], ["5022002", "III"], ["7810800", "III"]]) {
    assert.equal(byId[id].status, "OPTANTE", id + " não está no Anexo VI");
    assert.equal(byId[id].anexos, anexo, id);
  }
  assert.equal(byId["6621502"].status, "AMBIGUO", "auditoria atuarial é Anexo V com Fator R");
});

test("âncoras de classificação por anexo", () => {
  const fs = require("node:fs");
  const cls = JSON.parse(fs.readFileSync(new URL("./classificacao_simples_23.json", import.meta.url), "utf8"));
  const byId = Object.fromEntries(cls.map(x => [x.id, x]));
  const anexo = (id) => byId[id].anexos;
  assert.equal(anexo("0111301"), "I", "agropecuária");
  assert.equal(anexo("4711301"), "I", "comércio");
  assert.equal(anexo("5611201"), "I", "alimentação");
  assert.equal(anexo("3311200"), "III", "divisão 33 é serviço, não indústria");
  assert.equal(anexo("3321000"), "III", "instalação de máquinas");
  assert.equal(anexo("3250706"), "III", "prótese dentária é serviço");
  assert.equal(byId["3250706"].fatorR, "SIM");
  assert.equal(anexo("7500100"), "V", "veterinária parte do Anexo V");
  assert.equal(byId["7500100"].fatorR, "SIM");
  for (const id of ["8630501", "8630503", "6821802", "6822600", "9313100", "7319001", "6202300"]) {
    assert.equal(byId[id].fatorR, "SIM", id + " depende do Fator R");
  }
});
