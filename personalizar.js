// Painel Personalizar: a pessoa toca em uma cor e o app de verdade muda na frente dela.
(function () {
"use strict";
const T = window.Tema, A = window.Telas, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], calmo = matchMedia("(prefers-reduced-motion:reduce)"), estreito = matchMedia("(max-width:720px)");
const B = $("#paleta"), PN = $("#painel"), G = window.Grupos.lista;
const PARTES = { carteira: "Carteira", costura: "Costura", destaque: "Saldo e botões", gastos: "Lado Gastos", investir: "Investimentos", fundo: "Fundo", grupos: "Grupos" };
let ultimo = "luz", parte = "carteira", grupo = G[0].id, livre = false, H = [0, 0, 0];
const ic = { fecha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', sorteio: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3.500l9 10H20M4 17h3.500l2.500-2.800M14 9.800L16.500 7H20M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500"/></svg>' };
const cor = (p = parte) => { const a = T.atual; return p === "grupos" ? T.grupo(grupo) : p === "costura" ? a.costura || misto(a.carteira) : p === "gastos" && a.iguais ? a.destaque : a[p]; };
// A costura automática é a cor da carteira clareada, igual ao desenho do couro.
const misto = (c) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return "#" + v.map((x) => Math.round(x * 0.3 + 255 * 0.7).toString(16).padStart(2, "0")).join(""); };
const nomeCor = (c) => { const [h, s, v] = T.paraHsv(c); if (v < 0.16) return "quase preto"; if (s < 0.09) return v > 0.94 ? "branco" : "cinza"; const n = h < 14 || h >= 346 ? "vermelho" : h < 40 ? (v < 0.75 ? "marrom" : "laranja") : h < 68 ? "amarelo" : h < 160 ? "verde" : h < 195 ? "turquesa" : h < 245 ? "azul" : h < 290 ? "roxo" : "rosa"; return n + (v < 0.5 ? " escuro" : s < 0.45 ? " claro" : ""); };

function monta() {
  PN.innerHTML = `<div class="p-topo"><h2>Personalizar</h2><button class="redondo" data-p="sorteia" aria-label="Sortear cores">${ic.sorteio}</button><button class="redondo" data-p="fecha" aria-label="Fechar">${ic.fecha}</button></div>
  <div class="p-corpo"><div class="prontos" role="group" aria-label="Combinações prontas">${T.PRONTOS.map((p, i) => `<button data-pronto="${i}" style="--f:${p.degrade ? T.amostra(p.degrade) : p.fundo};--c:${p.carteira};--s:${p.costura || misto(p.carteira)};--d:${p.destaque}"><i><u></u><s></s></i><span>${p.nome}</span></button>`).join("")}</div>
  <div class="abas" role="group" aria-label="O que mudar">${Object.entries(PARTES).map(([k, n]) => `<button data-parte="${k}"><i></i>${n}</button>`).join("")}</div>
  <div id="p-mais"></div><div class="tons" role="group" aria-label="Cores"></div>
  <div class="livre" hidden><div class="area" role="slider" tabindex="0" aria-label="Força e brilho da cor. Use as setas" aria-valuemin="0" aria-valuemax="100"><i></i></div><input type="range" class="arco" min="0" max="359" step="1" aria-label="Tom da cor"><label class="codigo"><i></i>Código<input id="p-hex" maxlength="7" autocomplete="off" spellcheck="false" autocapitalize="off"></label></div>
  <button class="tira" data-p="volta">Voltar ao original</button></div>`;
}
function desenha() {
  const a = T.atual, cores = parte === "fundo" ? T.FUNDOS : T.CORES, c = cor(), dentro = cores.includes(c) && !(parte === "costura" && !a.costura);
  $$("[data-parte]", PN).forEach((b) => b.setAttribute("aria-pressed", b.dataset.parte === parte));
  if (a.degrade) ultimo = a.degrade; const dg = parte === "fundo" && !!a.degrade; const ig = parte === "gastos" && a.iguais; if (dg || ig) livre = false; $(".tons", PN).hidden = dg || ig;
  $("#p-mais").innerHTML = parte === "fundo" ? `<div class="acab dois" role="group" aria-label="Tipo de fundo"><button data-tipo="g" aria-pressed="${dg}">Degradê</button><button data-tipo="" aria-pressed="${!dg}">Cor lisa</button></div>${dg ? `<div class="graus" role="group" aria-label="Degradês">${Object.entries(T.DEGRADES).map(([k, d]) => `<button data-grau="${k}" aria-pressed="${k === a.degrade}" style="--f:${T.amostra(k)}"><i></i><span>${d.nome}</span></button>`).join("")}</div>` : ""}` : parte === "gastos" ? `<div class="acab dois" role="group" aria-label="Cor do lado Gastos"><button data-igual="" aria-pressed="${!ig}">Cor própria</button><button data-igual="1" aria-pressed="${ig}">Igual ao Saldo</button></div>${ig ? '<p class="p-nota">Segue a cor de Saldo e botões.</p>' : ""}` : parte === "carteira" ? `<div class="acab" role="group" aria-label="Acabamento">${Object.entries(T.ACAB).map(([k, n]) => `<button data-acab="${k}" aria-pressed="${k === a.acab}">${n}</button>`).join("")}</div>` : parte === "grupos" ? `<div class="abas gr" role="group" aria-label="Grupo">${G.map((g) => `<button data-qual="${g.id}" aria-pressed="${g.id === grupo}"><i></i>${g.nome}</button>`).join("")}</div>` : "";
  $(".tons", PN).innerHTML = `<button class="arcoiris" data-p="livre" aria-expanded="${livre}" aria-label="Qualquer cor"></button>` + (parte === "costura" ? `<button data-auto aria-pressed="${!a.costura}" style="--k:${misto(a.carteira)}" aria-label="Automática"><b>A</b></button>` : "") + cores.map((x) => `<button data-tom="${x}" aria-pressed="${dentro && x === c}" style="--k:${x}" aria-label="${nomeCor(x)}, ${x}"></button>`).join("");
  $(".livre", PN).hidden = !livre; marca(); puxador(true);
}
// Atualiza só as bolinhas e o seletor; roda a cada quadro enquanto o dedo arrasta.
function marca() {
  const a = T.atual; $$("[data-parte]", PN).forEach((b) => { const k = b.dataset.parte; b.firstChild.style.background = k === "grupos" ? `conic-gradient(${G.map((g, i) => `${T.grupo(g.id)} ${i / G.length}turn ${(i + 1) / G.length}turn`).join(",")})` : k === "fundo" && a.degrade ? T.amostra(a.degrade) : cor(k); }); $$("[data-qual]", PN).forEach((b) => { b.firstChild.style.background = T.grupo(b.dataset.qual); });
  $$("[data-pronto]", PN).forEach((b) => { const p = T.PRONTOS[b.dataset.pronto]; b.setAttribute("aria-pressed", ["carteira", "gastos", "investir", "destaque", "fundo"].every((k) => p[k] === a[k]) && !a.iguais && (p.degrade || "") === a.degrade && (p.costura || "") === a.costura); });
}
function puxador(le) {
  const c = cor(); if (le) { const n = T.paraHsv(c); H = n[1] && n[2] ? n : [H[0], n[1], n[2]]; } const [h, s, v] = H, ar = $(".area", PN);
  ar.style.setProperty("--h", `hsl(${h} 100% 50%)`); ar.firstChild.style.cssText = `left:${s * 100}%;top:${(1 - v) * 100}%;background:${c}`; ar.setAttribute("aria-valuenow", Math.round(v * 100)); ar.setAttribute("aria-valuetext", `${nomeCor(c)}, ${c}`);
  $(".arco", PN).value = Math.round(h); const x = $("#p-hex"); if (document.activeElement !== x) x.value = c; x.removeAttribute("aria-invalid"); $(".codigo i", PN).style.background = c;
}
let quadro = 0, espera;
// Muda agora; grava um pouco depois da última mudança.
function poe(p) { T.muda(p); if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; A.pinta(parte === "grupos" ? grupo : ""); marca(); }); clearTimeout(espera); espera = setTimeout(guarda, 350); }
const guarda = () => { clearTimeout(espera); espera = 0; if (!T.grava() && !avisou) { avisou = true; A.avisa("Este navegador não deixa guardar as cores"); } }; let avisou = false;
const escolhe = (c) => { if (parte === "grupos") poe({ grupos: { ...T.atual.grupos, [grupo]: c } }); else poe(parte === "fundo" ? { fundo: c, degrade: "" } : { [parte]: c }); };
const doH = () => { escolhe(T.deHsv(...H)); puxador(); $$("[data-tom],[data-auto]", PN).forEach((b) => b.setAttribute("aria-pressed", false)); };
const arrasta = (v) => document.documentElement.classList.toggle("arrasta", v);
// Leva a tela para o lugar onde a mudança aparece.
function mostra() {
  if (parte === "grupos") A.vai("gastos"); else if (parte === "investir") A.vai("investimentos"); else if (parte !== "fundo" && parte !== "destaque") { A.vai("inicio"); A.vira(parte === "gastos"); } else if (parte === "destaque") { A.vai("inicio"); A.vira(false); }
  if (estreito.matches) { const e = $(parte === "grupos" ? "#mapa" : parte === "investir" ? "#evo" : parte === "destaque" ? ".atalhos" : parte === "gastos" ? ".lados" : "#carteira"); if (e?.offsetWidth) scrollTo({ top: Math.max(0, e.getBoundingClientRect().top + scrollY - 14), behavior: calmo.matches ? "instant" : "smooth" }); }
}
const aberto = () => !PN.hidden;
function abre() {
  if (aberto()) return fecha(); if (!PN.firstChild) monta(); livre = false; desenha(); PN.hidden = false; document.body.classList.add("personaliza"); B.setAttribute("aria-expanded", true); mostra(); $("[data-p=fecha]", PN).focus({ preventScroll: true });
  if (!calmo.matches) { PN.animate([{ transform: estreito.matches ? "translateY(100%)" : "translateX(60px) scale(.96)", opacity: estreito.matches ? 1 : 0 }, { transform: "none", opacity: 1 }], { duration: 520, easing: "cubic-bezier(.16,1,.3,1)" }); $$(".prontos button", PN).forEach((b, i) => b.animate([{ transform: "translateY(18px) scale(.8)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, delay: 80 + i * 35, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" })); }
}
function fecha() {
  if (!aberto()) return; if (espera) guarda(); const fim = () => { PN.hidden = true; document.body.classList.remove("personaliza"); }; B.setAttribute("aria-expanded", false); B.focus({ preventScroll: true }); if (calmo.matches) return fim();
  PN.animate([{ transform: "none", opacity: 1 }, { transform: estreito.matches ? "translateY(100%)" : "translateX(40px)", opacity: estreito.matches ? 1 : 0 }], { duration: 220, easing: "cubic-bezier(.4,0,1,1)" }).onfinish = fim;
}
// Sorteio: um tom puxa os outros, para a combinação sair sempre combinando.
function sorteia() {
  const n = (a, b) => a + Math.random() * (b - a), um = (l) => l[Math.floor(Math.random() * l.length)], h = n(0, 360), g = (x) => (h + x + 720) % 360, claro = Math.random() < 0.3;
  poe({ carteira: T.deHsv(h, n(0.4, 0.9), n(0.6, 1)), gastos: T.deHsv(g(um([120, 150, 180, 210])), n(0.45, 0.85), n(0.85, 1)), investir: T.deHsv(g(um([60, 90, 240, 270])), n(0.4, 0.8), n(0.85, 1)), destaque: T.deHsv(g(um([0, 0, 30, -30, 180])), n(0.4, 0.8), 1), fundo: claro ? T.deHsv(h, n(0.02, 0.08), n(0.96, 1)) : T.deHsv(g(um([0, 0, 20, -20])), n(0.35, 0.65), n(0.05, 0.13)), degrade: Math.random() < 0.65 ? "suas" : "", iguais: false, costura: "", acab: um(Object.keys(T.ACAB)) }); desenha();
}
B.addEventListener("click", abre);
PN.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.p === "fecha") fecha(); else if (d.p === "sorteia") { if (!calmo.matches) b.firstChild.animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 600, easing: "cubic-bezier(.2,.9,.25,1)" }); sorteia(); }
  else if (d.p === "volta") { if (T.igual()) return A.avisa("As cores já são as originais"); const era = T.atual; T.muda({ ...T.PADRAO, grupos: {} }); guarda(); A.pinta("todos"); desenha(); A.avisa("Cores originais de volta", () => { T.muda(era); guarda(); A.pinta("todos"); if (aberto()) desenha(); A.avisa("Desfeito"); }); }
  else if (d.p === "livre") { livre = !livre; b.setAttribute("aria-expanded", livre); $(".livre", PN).hidden = !livre; if (livre) { puxador(true); $(".livre", PN).scrollIntoView({ block: "nearest", behavior: calmo.matches ? "instant" : "smooth" }); } }
  else if (d.pronto) { const { nome, ...p } = T.PRONTOS[d.pronto]; poe({ costura: "", degrade: "", iguais: false, ...p }); desenha(); }
  else if ("tipo" in d) { poe({ degrade: d.tipo ? ultimo : "" }); desenha(); $(`[data-tipo="${d.tipo}"]`, PN).focus({ preventScroll: true }); }
  else if ("igual" in d) { poe({ iguais: !!d.igual }); desenha(); $(`[data-igual="${d.igual}"]`, PN).focus({ preventScroll: true }); }
  else if (d.grau) { ultimo = d.grau; poe({ degrade: d.grau }); $$("[data-grau]", PN).forEach((x) => x.setAttribute("aria-pressed", x === b)); }
  else if (d.parte) { parte = d.parte; desenha(); mostra(); b.scrollIntoView({ block: "nearest", inline: "center", behavior: calmo.matches ? "instant" : "smooth" }); }
  else if (d.qual) { grupo = d.qual; $$("[data-qual]", PN).forEach((x) => x.setAttribute("aria-pressed", x === b)); const c = cor(); $$("[data-tom]", PN).forEach((x) => x.setAttribute("aria-pressed", x.dataset.tom === c)); puxador(true); }
  else if (d.acab) { poe({ acab: d.acab }); $$("[data-acab]", PN).forEach((x) => x.setAttribute("aria-pressed", x === b)); }
  else if (d.tom || "auto" in d) { d.tom ? escolhe(d.tom) : poe({ costura: "" }); $$("[data-tom],[data-auto]", PN).forEach((x) => x.setAttribute("aria-pressed", x === b)); puxador(true); }
});
// Área de cor: esquerda e direita mudam a força; em cima e embaixo, o brilho.
PN.addEventListener("pointerdown", (e) => {
  const ar = e.target.closest(".area"); if (e.target.closest(".arco")) arrasta(true); if (!ar) return; e.preventDefault(); ar.focus({ preventScroll: true }); ar.setPointerCapture?.(e.pointerId); arrasta(true); const r = ar.getBoundingClientRect(), le = (v) => { H[1] = Math.max(0, Math.min(1, (v.clientX - r.left) / r.width)); H[2] = 1 - Math.max(0, Math.min(1, (v.clientY - r.top) / r.height)); doH(); }; le(e);
  const solta = () => { ar.removeEventListener("pointermove", le); arrasta(false); }; ar.addEventListener("pointermove", le); ar.addEventListener("pointerup", solta, { once: true }); ar.addEventListener("pointercancel", solta, { once: true });
});
addEventListener("pointerup", () => arrasta(false));
PN.addEventListener("input", (e) => { if (e.target.matches(".arco")) { H[0] = +e.target.value; if (H[1] < 0.05) H[1] = 0.7; if (H[2] < 0.05) H[2] = 0.8; doH(); } else if (e.target.id === "p-hex") { let v = e.target.value.trim().toLowerCase(); if (!v.startsWith("#")) v = "#" + v; if (/^#[0-9a-f]{3}$/.test(v)) return; if (T.HEX.test(v)) { escolhe(v); puxador(true); $$("[data-tom],[data-auto]", PN).forEach((b) => b.setAttribute("aria-pressed", b.dataset.tom === v)); } } });
PN.addEventListener("change", (e) => { if (e.target.id === "p-hex") { const v = "#" + e.target.value.trim().replace("#", "").toLowerCase(), c = /^#[0-9a-f]{3}$/.test(v) ? "#" + [...v.slice(1)].map((x) => x + x).join("") : v; if (T.HEX.test(c)) { escolhe(c); e.target.value = c; puxador(true); } else e.target.setAttribute("aria-invalid", true); } arrasta(false); });
PN.addEventListener("keydown", (e) => { if (!e.target.matches(".area")) return; const p = e.shiftKey ? 0.1 : 0.02, m = { ArrowRight: [1, p], ArrowLeft: [1, -p], ArrowUp: [2, p], ArrowDown: [2, -p] }[e.key]; if (m) { e.preventDefault(); H[m[0]] = Math.max(0, Math.min(1, H[m[0]] + m[1])); doH(); } });
addEventListener("keydown", (e) => { if (e.key === "Escape" && aberto() && !$("dialog[open]")) fecha(); });
addEventListener("pagehide", () => { if (espera) guarda(); });
})();
