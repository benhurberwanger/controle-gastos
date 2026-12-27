// Investimentos: o que a pessoa guardou e as contas de rendimento. Fica numa chave própria, separada das contas e dos cartões.
(function () {
"use strict";
const C = window.Core, KEY = "controle-investimentos.v1", KCDI = "controle-cdi.v1";
// id, nome, cor, exemplo de nome, se pode render pelo CDI
const TIPOS = [
  ["cdb", "CDB, LCI e LCA", "#4a94ff", "CDB do Nubank", 1], ["tesouro", "Tesouro Direto", "#ffc93c", "Tesouro Selic 2031", 1], ["poupanca", "Poupança", "#ff6fd2", "Poupança da Caixa", 0],
  ["acoes", "Ações", "#ff5a4a", "Ações da bolsa", 0], ["fii", "Fundos imobiliários", "#ff931f", "Fundo de shoppings", 0], ["fundos", "Fundos", "#9a86ff", "Fundo do banco", 1],
  ["cripto", "Cripto", "#33c7d9", "Bitcoin", 0], ["previdencia", "Previdência", "#a094b8", "Previdência da empresa", 1], ["outro", "Outro", "#d9d2e6", "Empréstimo a um amigo", 0],
].map(([id, nome, cor, ex, cdi]) => ({ id, nome, cor, ex, cdi: !!cdi }));
const tipo = (id) => TIPOS.find((t) => t.id === id) || TIPOS.at(-1);
let L = [], real = false, trava = false, serie = [], falhou = false, fatores = new Map();

// ---------- conferência: só abre e só grava o que está inteiro ----------
const okId = (x) => typeof x === "string" && /^[\w-]{1,80}$/.test(x), txt = (x, n) => (typeof x === "string" ? x.slice(0, n) : ""), din = (v) => Number.isSafeInteger(v) && v >= 0 && v < 1e13;
function valida(o) {
  if (!o || o.v !== 1 || !Array.isArray(o.itens)) throw new Error("Investimentos: formato desconhecido"); const ids = new Set(), unico = (id) => { if (!okId(id) || ids.has(id)) throw new Error("Investimentos: identificação inválida"); ids.add(id); return id; };
  return { v: 1, itens: o.itens.map((i) => ({ id: unico(i.id), nome: txt(i.nome, 40), tipo: tipo(i.tipo).id, onde: txt(i.onde, 60), cdi: Number.isFinite(i.cdi) && i.cdi > 0 && i.cdi <= 300 ? i.cdi : 0,
    mov: (Array.isArray(i.mov) ? i.mov : []).map((m) => { if (!["entra", "sai", "renda", "vale"].includes(m.t) || !din(m.v) || (m.t !== "vale" && !m.v) || !C.validDate(m.d)) throw new Error("Investimentos: movimento inválido"); return { id: unico(m.id), t: m.t, d: m.d, v: m.v }; }) })) };
}
function grava() {
  if (!real) { localStorage.removeItem(KEY); return true; } if (trava) return false;
  try { localStorage.setItem(KEY, JSON.stringify(valida({ v: 1, itens: L }))); return true; } catch (e) { console.error(e); return false; }
}
try { const cru = localStorage.getItem(KEY); if (cru) { L = valida(JSON.parse(cru)).itens; real = true; } } catch (e) { trava = true; real = true; console.error(e); }

// ---------- CDI: a taxa oficial de cada dia útil, publicada pelo Banco Central ----------
// Quanto R$ 1 vira de um dia até outro, rendendo p% do CDI.
function acumulado(p) { if (!fatores.has(p)) { let f = 1; fatores.set(p, serie.map(([d, r]) => [d, (f *= 1 + (r / 100) * (p / 100))])); } return fatores.get(p); }
function fator(p, d) { const A = acumulado(p); let a = 0, b = A.length; while (a < b) { const m = (a + b) >> 1; A[m][0] < d ? (a = m + 1) : (b = m); } return a ? A[a - 1][1] : 1; } // vale até a véspera de d
const poeSerie = (s) => { serie = s; fatores = new Map(); };
const bomCdi = (s) => Array.isArray(s) && s.length && s.every((x) => C.validDate(x[0]) && x[1] >= 0 && x[1] < 1);
// Só o ano é enviado na consulta; nada da pessoa sai do aparelho.
async function buscaCdi(hoje) {
  const usa = L.filter((i) => i.cdi && i.mov.length); if (!real || !usa.length) return false; const ini = Math.max(+hoje.slice(0, 4) - 9, +usa.flatMap((i) => i.mov.map((m) => m.d)).sort()[0].slice(0, 4));
  try { const g = JSON.parse(localStorage.getItem(KCDI) || "null"); if (g && bomCdi(g.s)) { if (g.ini <= ini) poeSerie(g.s); if (g.ini <= ini && g.em === hoje) return true; } } catch (e) { /* cópia ruim: busca de novo */ }
  const corta = new AbortController(), t = setTimeout(() => corta.abort(), 9000);
  try {
    const r = await fetch(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.12/dados?formato=json&dataInicial=01/01/${ini}&dataFinal=31/12/${hoje.slice(0, 4)}`, { signal: corta.signal, credentials: "omit", referrerPolicy: "no-referrer" }); if (!r.ok) throw new Error(r.status);
    const s = (await r.json()).map((x) => [x.data.split("/").reverse().join("-"), +x.valor]); if (!bomCdi(s)) throw new Error("série inesperada");
    poeSerie(s); falhou = false; try { localStorage.setItem(KCDI, JSON.stringify({ em: hoje, ini, s })); } catch (e) { /* sem espaço: vale só agora */ } return true;
  } catch (e) { falhou = !serie.length; return falhou; } finally { clearTimeout(t); }
}

// ---------- contas ----------
const ordem = (i) => i.mov.map((m, n) => [m, n]).sort((a, b) => (a[0].d < b[0].d ? -1 : a[0].d > b[0].d ? 1 : a[1] - b[1])).map((x) => x[0]), fluxo = (m) => (m.t === "entra" ? m.v : m.t === "sai" ? -m.v : 0);
// Valor em um dia. Entre duas atualizações, o ganho é dividido por igual entre os dias; depois da última, rende pelo CDI se a pessoa escolheu isso.
function valor(i, d, M = ordem(i)) {
  if (!M.length || M[0].d > d) return 0; let a = -1, b = -1; M.forEach((m, n) => { if (m.t === "vale") { if (m.d <= d) a = n; else if (b < 0) b = n; } });
  const base = a < 0 ? 0 : M[a].v, d0 = a < 0 ? M[0].d : M[a].d; let v = base;
  if (b < 0 && i.cdi && serie.length) { const F = fator(i.cdi, d); v = (base * F) / fator(i.cdi, d0); for (let n = a + 1; n < M.length && M[n].d <= d; n++) v += (fluxo(M[n]) * F) / fator(i.cdi, M[n].d); return Math.max(0, Math.round(v)); }
  for (let n = a + 1; n < M.length && M[n].d <= d; n++) v += fluxo(M[n]);
  if (b >= 0) { let fim = base; for (let n = a + 1; n < b; n++) fim += fluxo(M[n]); v += ((M[b].v - fim) * C.daysBetween(d0, d)) / C.daysBetween(d0, M[b].d); }
  return Math.max(0, Math.round(v));
}
// posto: o que entrou menos o que saiu. rendeu: tudo que voltou ou está lá, menos tudo que entrou.
function resumo(i, d, M = ordem(i)) { let entrou = 0, saiu = 0, renda = 0; for (const m of M) if (m.d <= d) { if (m.t === "entra") entrou += m.v; else if (m.t === "sai") saiu += m.v; else if (m.t === "renda") renda += m.v; } const v = valor(i, d, M); return { valor: v, posto: entrou - saiu, rendeu: v + saiu + renda - entrou, entrou, renda }; }
function soma(itens, d) { const t = { valor: 0, posto: 0, rendeu: 0, entrou: 0, renda: 0 }; for (const i of itens) { const r = resumo(i, d, i.M || ordem(i)); for (const k in t) t[k] += r[k]; } return t; }
const inicio = (itens) => itens.flatMap((i) => i.mov.map((m) => m.d)).sort()[0];
// Pontos do gráfico, espaçados por igual, do começo até hoje.
function linha(itens, de, ate, max = 72) { const X = itens.map((i) => ({ ...i, M: ordem(i) })), n = C.daysBetween(de, ate), q = Math.max(1, Math.min(max, n)); return Array.from({ length: q + 1 }, (_, k) => { const d = C.addDays(de, Math.round((k * n) / q)); return { d, ...soma(X, d) }; }); }
const ultima = (i) => ordem(i).filter((m) => m.t === "vale").at(-1)?.d || inicio([i]);

// ---------- exemplo, só em memória ----------
function demo(hoje) {
  const m = (n, dia) => C.dayIn(C.addMonths(C.monthOf(hoje), -n), dia); let k = 0; const mv = (t, d, v) => ({ id: "exi" + ++k, t, d, v }), todo = (de, v, dia) => Array.from({ length: de }, (_, n) => mv("entra", m(de - n, dia), v));
  L = [
    { id: "exi-a", nome: "CDB de resgate diário", tipo: "cdb", onde: "Nubank", cdi: 100, mov: [mv("entra", m(16, 5), 400000), ...todo(14, 30000, 8)] },
    { id: "exi-b", nome: "Tesouro IPCA 2035", tipo: "tesouro", onde: "Banco Inter", cdi: 0, mov: [mv("entra", m(13, 12), 500000), mv("vale", m(9, 10), 518400), mv("vale", m(5, 10), 531900), mv("vale", m(1, 20), 561200)] },
    { id: "exi-c", nome: "Ações da bolsa", tipo: "acoes", onde: "Banco Inter", cdi: 0, mov: [mv("entra", m(11, 3), 250000), mv("vale", m(8, 3), 231800), mv("entra", m(6, 9), 120000), mv("vale", m(4, 3), 389500), mv("vale", m(1, 22), 421300)] },
    { id: "exi-d", nome: "Fundo de shoppings", tipo: "fii", onde: "Banco Inter", cdi: 0, mov: [mv("entra", m(10, 14), 200000), ...[8, 6, 4, 2].map((n) => mv("renda", m(n, 15), 3120)), mv("vale", m(1, 15), 204600)] },
    { id: "exi-e", nome: "Bitcoin", tipo: "cripto", onde: "", cdi: 0, mov: [mv("entra", m(7, 18), 100000), mv("vale", m(4, 18), 121500), mv("vale", m(1, 25), 91400)] },
  ];
  L.forEach((i) => (i.mov = i.mov.filter((x) => x.d <= hoje))); const s = []; for (let d = m(17, 1); d < hoje; d = C.addDays(d, 1)) { const w = new Date(d + "T12:00:00").getDay(); if (w && w < 6) s.push([d, 0.05]); } poeSerie(s);
}
window.Investe = { TIPOS, tipo, get itens() { return L; }, get real() { return real; }, get trava() { return trava; }, get semTaxa() { return falhou; }, get ateCdi() { return serie.at(-1)?.[0]; }, tem: () => real && L.length > 0,
  comeca() { if (!real) { L = []; real = true; poeSerie([]); } }, foto: () => JSON.stringify({ L, real }), volta(f) { const o = JSON.parse(f), era = real; L = o.L; real = o.real; if (!real && era) demo(C.today()); }, exemplo() { if (!real) demo(C.today()); },
  grava, valida, valor, resumo, soma, inicio, linha, ultima, ordem, buscaCdi, poeSerie, põe: (x) => (L = x) };
})();
