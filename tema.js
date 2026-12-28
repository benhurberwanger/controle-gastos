// Aparência escolhida pela pessoa. Fica separada dos dados financeiros e só é gravada quando ela muda alguma coisa.
(function () {
"use strict";
const CHAVE = "controle-aparencia.v1", HEX = /^#[0-9a-f]{6}$/;
const PADRAO = { carteira: "#b9a6ff", gastos: "#ffcb45", iguais: false, investir: "#7cc4ff", destaque: "#b9a6ff", fundo: "#0e0a18", degrade: "luz", costura: "", acab: "couro", grupos: {} };
const GRUPOS = { "g-fixos": "#ffc93c", "g-comida": "#ff5a4a", "g-transporte": "#4a94ff", "g-lazer": "#ff6fd2", "g-saude": "#ff931f", "g-compras": "#9a86ff", "g-outros": "#a094b8" };
const ACAB = { couro: "Couro", graudo: "Graúdo", tecido: "Tecido", liso: "Liso" };
const PRONTOS = [
  { nome: "Original", carteira: "#b9a6ff", gastos: "#ffcb45", investir: "#7cc4ff", destaque: "#b9a6ff", fundo: "#0e0a18", degrade: "luz" },
  { nome: "Azul", carteira: "#3d7bff", gastos: "#ffcb45", investir: "#ffcb45", destaque: "#7cb0ff", fundo: "#0a1020" },
  { nome: "Caramelo", carteira: "#b8733a", gastos: "#efc68c", investir: "#efc68c", destaque: "#f2a65a", fundo: "#17100b", costura: "#f3dcb8" },
  { nome: "Preto", carteira: "#1d1d21", gastos: "#d9d9de", investir: "#d9d9de", destaque: "#f4f4f6", fundo: "#000000", costura: "#b4b4bd" },
  { nome: "Cereja", carteira: "#c81e3c", gastos: "#ffb3a7", investir: "#ffb3a7", destaque: "#ff6b81", fundo: "#16080c" },
  { nome: "Elétrico", carteira: "#c9f73a", gastos: "#ff4fd8", investir: "#c9f73a", destaque: "#41e4f5", fundo: "#0b0b12" },
  { nome: "Dia", carteira: "#3a50ff", gastos: "#ff8347", investir: "#ff8347", destaque: "#3a50ff", fundo: "#f3f5fc" },
  { nome: "Céu", carteira: "#14233f", gastos: "#ffcb45", investir: "#ffcb45", destaque: "#4a94ff", fundo: "#e6f1ff", costura: "#7cc4ff" },
  { nome: "Chiclete", carteira: "#ff8fc4", gastos: "#7cc4ff", investir: "#7cc4ff", destaque: "#ff6fae", fundo: "#fff0f6" },
  { nome: "Mata", carteira: "#2f8f63", gastos: "#f0d264", investir: "#f0d264", destaque: "#7ed6a5", fundo: "#08130f" },
];
const CORES = "#b9a6ff #9a86ff #6a4dff #3d7bff #4a94ff #7cc4ff #33c7d9 #1fa58a #2f8f63 #a8d84a #ffe04a #ffcb45 #ff931f #ff6a2b #ff5a4a #c81e3c #ff6fd2 #ff9ccf #b8733a #7a4526 #5c1a2e #14233f #1d1d21 #f4efe6".split(" ");
const FUNDOS = "#0e0a18 #000000 #121214 #0a1020 #07151a #08130f #16080c #17100b #241a3d #14284d #3a1230 #4a2412 #f3f5fc #ffffff #fbf3ea #e6f1ff #fff0f6 #e9f7ef #b9a6ff #ffcb45 #ff8a73 #7cc4ff #3a50ff #c2185b".split(" ");

// Fundos embaçados. Cada luz é [posição x, posição y, largura, altura, força], tudo em partes da tela.
const LUZES = {
  topo: [[0.08, 0.06, 0.85, 0.4, 0.6], [0.98, 0.18, 0.78, 0.38, 0.45], [0.45, 0.46, 1, 0.42, 0.45]],
  tela: [[0, 0, 0.9, 0.5, 0.62], [1.05, 0.38, 0.94, 0.5, 0.62], [-0.05, 0.76, 0.94, 0.46, 0.55], [1, 1.06, 0.85, 0.34, 0.48]],
  baixo: [[0.5, 1.1, 1.35, 0.4, 0.66], [0.1, 0.92, 1.3, 0.54, 0.58], [0.82, 0.56, 1.35, 0.64, 0.6]],
};
const DEGRADES = {
  luz: { nome: "Luz", base: "#0e0a18", luz: "topo", cores: ["#7a4dff", "#ff5fa8", "#2f7bff"] },
  suas: { nome: "Suas cores", luz: "topo" }, // segue a carteira, o lado Gastos e os botões
  aurora: { nome: "Aurora", base: "#130c26", luz: "tela", cores: ["#3566f5", "#7c36e8", "#c4327f", "#ff8a4a"] },
  sol: { nome: "Pôr do sol", base: "#0e0a18", luz: "baixo", cores: ["#ff7a3d", "#c42a72", "#4f27b0"] },
  mar: { nome: "Mar", base: "#06101f", luz: "tela", cores: ["#0f63ff", "#0fa7c4", "#2a3bd0", "#17c99c"] },
  brasa: { nome: "Brasa", base: "#130909", luz: "baixo", cores: ["#ff5a2b", "#c81e3c", "#5e1a3c"] },
  neon: { nome: "Neon", base: "#07060f", luz: "topo", cores: ["#ff2fb0", "#00b8ff", "#6a2bff"] },
  mata: { nome: "Mata", base: "#06120e", luz: "tela", cores: ["#1d9a6c", "#0f6a7a", "#4f9636", "#c9a53c"] },
  vinho: { nome: "Vinho", base: "#13070f", luz: "tela", cores: ["#a3195b", "#5a1a8a", "#d63a63", "#7a1f3a"] },
  grafite: { nome: "Grafite", base: "#0c0c0f", luz: "topo", cores: ["#6b7180", "#4a4f5e", "#3a4152"] },
  manha: { nome: "Manhã", base: "#fff7ef", luz: "topo", cores: ["#ffab80", "#ffd05e", "#ff9cc0"] },
  ceu: { nome: "Céu", base: "#eef5ff", luz: "tela", cores: ["#7dbcff", "#b3a0ff", "#8fdcec", "#ffc6dd"] },
  algodao: { nome: "Algodão", base: "#fff3f9", luz: "tela", cores: ["#ff9fcb", "#b9a4ff", "#9bd2ff", "#ffd2a0"] },
  menta: { nome: "Menta", base: "#f1fbf6", luz: "topo", cores: ["#86dfb8", "#a6d6ff", "#dcea8a"] },
};

// ---------- contas de cor ----------
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), hex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mistura = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const luz = (c) => { const [r, g, b] = rgb(c).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contraste = (a, b) => { const x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const deHsv = (h, s, v) => { const f = (n) => { const k = (n + h / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); }; return hex([f(5), f(3), f(1)]); };
const paraHsv = (c) => { const [r, g, b] = rgb(c).map((v) => v / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b); return [d ? ((M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360 : 0, M ? d / M : 0, M]; };
const ESCURA = "#140e20", CLARA = "#ffffff";
// A letra que mais se lê em cima de uma cor.
const letra = (c) => { const e = contraste(c, ESCURA), b = contraste(c, CLARA); return Math.max(e, b) < 4.5 ? "#000000" : e >= b ? ESCURA : CLARA; };
// Clareia ou escurece uma cor só o necessário para ela ser lida em todos os fundos dados.
function legivel(c, fundos) { const ok = (x) => fundos.every((f) => contraste(x, f) >= 4.62); if (ok(c)) return c; const polo = Math.min(...fundos.map((f) => contraste("#ffffff", f))) >= Math.min(...fundos.map((f) => contraste("#000000", f))) ? "#ffffff" : "#000000"; for (let t = 0.08; t < 1; t += 0.08) { const x = mistura(c, polo, t); if (ok(x)) return x; } return polo; }

// ---------- fundo: uma cor só vira todas as superfícies e letras ----------
const QUEDA = [1, 0.9, 0.66, 0.37, 0.13, 0]; // a luz some devagar, sem borda
const receita = (id) => { const d = DEGRADES[id], c = d.cores || [E.carteira, E.iguais ? E.destaque : E.gastos, E.destaque]; return { base: d.base || E.fundo, luzes: LUZES[d.luz].map((l, i) => [...l, c[i % c.length]]) }; };
const pinceis = ({ base, luzes }, f = 1) => [...luzes.map(([x, y, w, a, o, c]) => `radial-gradient(ellipse ${w * 100}% ${a * 100}% at ${x * 100}% ${y * 100}%,${QUEDA.map((q, i) => `${alfa(c, +(o * q * f).toFixed(3))} ${i * 20}%`).join(",")})`), base].join(",");
// A cor exata do degradê em um ponto da tela: serve para saber se a letra se lê em todos eles.
function ponto({ base, luzes }, f, x, y) {
  let c = rgb(base); for (const [lx, ly, w, a, o, k] of [...luzes].reverse()) { const d = Math.hypot((x - lx) / w, (y - ly) / a) * 5; if (d >= 5) continue; const i = Math.floor(d), q = (QUEDA[i] + (QUEDA[i + 1] - QUEDA[i]) * (d - i)) * o * f, m = rgb(k); c = c.map((v, j) => v + (m[j] - v) * q); } return hex(c);
}
// Força do degradê: a maior em que a letra ainda se lê na tela toda.
function degrade(id) {
  const r = receita(id), claro = letra(r.base) !== CLARA, polo = claro ? "#000000" : CLARA; let f = 1, extremo;
  for (; ; f -= 0.1) { let pior = 99; for (let x = 0; x <= 1; x += 0.1) for (let y = 0; y <= 1; y += 0.05) { const c = ponto(r, f, x, y), k = contraste(c, polo); if (k < pior) { pior = k; extremo = c; } } if (pior >= (claro ? 9 : 6.4) || f < 0.15) break; }
  return { base: r.base, css: pinceis(r, f), extremo, alto: ponto(r, f, 0.5, 0), lado: ponto(r, f, 1, 0.4) };
}
function superficies(c, extremo) {
  const p = lisas(c); if (!extremo) return p; p.extremo = extremo; const F = [extremo, p.alto, p.alto2]; if (Math.min(...[...F, mistura(extremo, p.giz, 0.1)].map((f) => contraste(p.giz, f))) < 5) p.giz = p.claro ? "#000000" : CLARA;
  for (const k of ["cinza", "apag", "ent", "mal"]) p[k] = legivel(p[k], F); p.folga = contraste(p.giz, extremo) > 10.8; return p;
}
function lisas(c) {
  if (c === PADRAO.fundo) return { fundo: c, alto: "#1b1529", alto2: "#2a213d", giz: "#f6f3fb", cinza: "#9f97ad", apag: "#9189a0", cheia: "#120e18", ent: "#8cc8ff", mal: "#ff8d80", claro: false, folga: true };
  const L = luz(c), claro = letra(c) !== CLARA, m = (b, t) => mistura(c, b, t);
  const [alto, alto2] = !claro ? (L < 0.06 ? [m(CLARA, 0.065), m(CLARA, 0.14)] : [m("#000000", 0.2), m("#000000", 0.36)]) : L > 0.93 ? [m(ESCURA, 0.05), m(ESCURA, 0.11)] : L > 0.6 ? [m(CLARA, 0.55), m(ESCURA, 0.09)] : [m(CLARA, 0.28), m(CLARA, 0.46)];
  const F = [c, alto, alto2], pior = (x) => Math.min(...F.map((f) => contraste(x, f))); let giz = claro ? mistura(ESCURA, c, 0.06) : mistura(CLARA, c, 0.05); if (pior(giz) < 7) giz = claro ? "#000000" : CLARA;
  let cinza = giz; for (let t = 0.44; t > 0; t -= 0.04) { const x = mistura(giz, c, t); if (pior(x) >= 4.6) { cinza = x; break; } }
  return { fundo: c, alto, alto2, giz, cinza, apag: cinza, cheia: letra(giz), ent: legivel(claro ? "#1f6fd6" : "#8cc8ff", F), mal: legivel(claro ? "#d33a2c" : "#ff8d80", F), claro, folga: pior(giz) > 9 };
}
let E = JSON.parse(JSON.stringify(PADRAO)), P;
const alfa = (c, a) => `rgb(${rgb(c).join(" ")}/${a})`;
// Cores que vão por cima de uma cor escolhida: letra, contraletra, barras e a barra acesa.
function sobre(el, n, c, extra) {
  const t = letra(c), clara = t === CLARA, s = el.style; s.setProperty("--" + n, c); const k = extra; s.setProperty("--t" + k, t); s.setProperty("--t" + k + "i", clara ? c === CLARA ? ESCURA : letra(CLARA) : CLARA); s.setProperty("--t" + k + "a", clara ? 0.5 : 0.86); s.setProperty("--t" + k + "o", !clara && luz(c) > 0.72 ? "#ff5a4a" : "#ffffff");
  s.setProperty("--t" + k + "r", contraste(c, P.fundo) < 1.2 ? `inset 0 0 0 1.5px ${alfa(P.giz, 0.28)}` : "none");
}
function couro(el, c) {
  sobre(el, "couro", c, "c"); const s = el.style, escura = letra(c) !== CLARA, funda = mistura(c, ESCURA, 0.2);
  s.setProperty("--fenda", !escura || contraste(funda, letra(c)) >= 4.5 ? "rgb(20 14 32/.2)" : "rgb(255 255 255/.24)"); s.setProperty("--rel", escura ? "0 1px 0 rgb(255 255 255/.32)" : "0 1px 0 rgb(0 0 0/.4)"); s.setProperty("--tcf", contraste(c, letra(c)) > 8 ? 0.68 : 1);
}
function pagina() {
  const g = E.degrade && degrade(E.degrade); P = superficies(g ? g.base : E.fundo, g && g.extremo); memo.clear(); const r = document.documentElement, s = r.style; g ? (r.dataset.degrade = "") : delete r.dataset.degrade; s.setProperty("--g", g ? g.css : E.fundo); g && (s.setProperty("--extremidade", g.lado), s.setProperty("--nasce", g.alto)); for (const k of ["fundo", "alto", "alto2", "giz", "cinza", "apag", "cheia", "ent", "mal"]) s.setProperty("--" + k, P[k]);
  s.setProperty("--linha", alfa(P.giz, 0.1)); s.setProperty("--aro", alfa(P.giz, 0.34)); s.setProperty("--somb", P.claro ? 0.26 : 0.6); s.setProperty("--tff", P.folga ? 0.68 : 1); s.colorScheme = P.claro ? "light" : "dark";
  sobre(r, "dest", E.destaque, "d"); E.costura ? s.setProperty("--ponto", E.costura) : s.removeProperty("--ponto"); r.dataset.acab = E.acab; document.querySelector('meta[name="theme-color"]')?.setAttribute("content", g ? g.alto : P.fundo);
}
// Cor de um grupo, com a letra por cima e a versão que se lê no fundo.
const memo = new Map();
function kk(c) {
  if (!memo.has(c)) { const bloco = mistura(P.alto, c, 0.16); memo.set(c, `--k:${c};--ki:${letra(c)};--kl:${legivel(c, [bloco])}${contraste(c, P.fundo) < 1.2 ? `;--anel:inset 0 0 0 1.5px ${alfa(P.giz, 0.28)}` : ""}`); }
  return memo.get(c);
}
function confere(o) {
  const r = JSON.parse(JSON.stringify(PADRAO)); if (!o || typeof o !== "object") return r; for (const k of ["carteira", "gastos", "investir", "destaque", "fundo", "costura"]) if (HEX.test(o[k])) r[k] = o[k];
  if (!HEX.test(o.investir)) r.investir = PRONTOS.find((p) => ["carteira", "gastos", "destaque", "fundo"].every((k) => p[k] === r[k]))?.investir || r.investir; // escolha feita antes de existir esta tela
 
  // Quem já tinha escolhido uma cor de fundo continua com ela, lisa.
  r.degrade = o.degrade === "" || Object.hasOwn(DEGRADES, o.degrade) ? o.degrade : r.fundo === PADRAO.fundo ? PADRAO.degrade : "";
  r.iguais = o.iguais === true; // lado Gastos com a mesma cor do lado Saldo
  if (Object.hasOwn(ACAB, o.acab)) r.acab = o.acab; for (const g in GRUPOS) if (HEX.test(o.grupos?.[g]) && o.grupos[g] !== GRUPOS[g]) r.grupos[g] = o.grupos[g]; return r;
}
const igual = () => JSON.stringify(E) === JSON.stringify(PADRAO);
function muda(parte) { E = confere({ ...E, ...parte }); pagina(); }
function grava() { try { igual() ? localStorage.removeItem(CHAVE) : localStorage.setItem(CHAVE, JSON.stringify(E)); return true; } catch (e) { return false; } }
try { E = confere(JSON.parse(localStorage.getItem(CHAVE) || "null")); } catch (e) { /* sem aparência gravada, fica a original */ }
pagina();
window.Tema = { get atual() { return JSON.parse(JSON.stringify(E)); }, get pagina() { return P; }, PADRAO, PRONTOS, DEGRADES, amostra: (id) => pinceis(receita(id)), CORES, FUNDOS, ACAB, GRUPOS, HEX, muda, grava, igual, kk, letra, contraste, sobre, couro, deHsv, paraHsv, grupo: (id) => E.grupos[id] || GRUPOS[id] || GRUPOS["g-outros"] };
})();
