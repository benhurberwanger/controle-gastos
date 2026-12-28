// Telas do Controle. Sem cadastro, mostra um exemplo em memória; no primeiro cadastro, passa a gravar neste navegador.
(function () {
"use strict";
const C = window.Core, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const calmo = matchMedia("(prefers-reduced-motion:reduce)");
const HOJE = C.today(), MES = C.monthOf(HOJE), HJ = +HOJE.slice(8), NB = "\u00a0";
let S, REAL = false, TRAVA = false, X, T, oculto = false, dia = HJ, verso = false, filtro = "", todas = false, FILA = [], PTS = [], CATS = [];
try { if (Store.raw()) { S = Store.load(); REAL = S.accounts.length + S.cards.length + S.tx.length > 0; } } catch (e) { TRAVA = true; console.error(e); }
if (!REAL) S = Store.demo(HOJE);
const MESES = "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" ");
const mes = (m) => MESES[+m.slice(5, 7) - 1], curto = (d) => `${+d.slice(8)}${NB}${mes(d).slice(0, 3)}`, cap = (s) => s[0].toUpperCase() + s.slice(1);
const NF = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), num = (v) => NF.format(Math.abs(v) / 100), inteiro = (v) => Math.floor(Math.abs(v) / 100).toLocaleString("pt-BR");
const rs = (v) => (oculto ? `R$${NB}••••` : `${v < 0 ? "−" : ""}R$${NB}${num(v)}`), pct = (v) => (oculto ? "••%" : Math.round(v * 100) + "%");
const cat = (id) => S.categories.find((c) => c.id === id), acc = (id) => S.accounts.find((a) => a.id === id), cartao = (id) => S.cards.find((c) => c.id === id);
const COR = { coral: "#ff5a4a", lilas: "#9a86ff", amarelo: "#ffc93c", rosa: "#ff6fd2", azul: "#4a94ff", laranja: "#ff931f", ameixa: "#a094b8" };
const DE = { salario: "azul", servicos: "amarelo", rendimentos: "rosa", "outras-entradas": "lilas" };
const corDe = (id) => (cat(id)?.kind === "in" ? COR[DE[id]] || COR.ameixa : Tema.grupo(Grupos.de(id).id)), kk = Tema.kk, vivas = () => S.accounts.filter((a) => !a.archived), cartoes = () => S.cards.filter((c) => !c.archived);
const banco = (x) => Bancos.de(x.color, x.bank, x.name), corConta = (id) => Bancos.acesa(banco(acc(id)));
const IC = { gastos: '<path d="M4 4h9v9H4zM16.500 4H20v9h-3.500zM4 16.500h5V20H4zM12.500 16.500H20V20h-7.500z"/>', "g-fixos": '<path d="M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z"/>', casa: '<path d="M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z"/>', lista: '<path d="M4 6h16M4 12h16M4 18h10"/>', cartao: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/>', contas: '<path d="M4 10h16L12 4zM6 10v8M12 10v8M18 10v8M4 20h16"/>', mais: '<path d="M12 5v14M5 12h14"/>', volta: '<path d="M14.500 5.500L8 12l6.500 6.500"/>', vai: '<path d="M9.500 5.500L16 12l-6.500 6.500"/>', fecha: '<path d="M6 6l12 12M18 6L6 18"/>',
  mercado: '<path d="M4 9.500h16l-1.500 10h-13zM8.500 9.500l2-5M15.500 9.500l-2-5"/>', "comer-fora": '<path d="M7 4v5a2.500 2.500 0 0 0 5 0V4M9.500 11.500V20M17 4v16M17 4c-2.500 1.500-3 5.500-2.500 9H17"/>', transporte: '<path d="M4 16.500V12l2-5.500h12l2 5.500v4.500zM4 12h16M7 16.500V19M17 16.500V19"/>', "contas-casa": '<path d="M13 3L5.500 13.500H11L10 21l8-11h-5.500z"/>', saude: '<path d="M12 20S4 15 4 9.500A4.200 4.200 0 0 1 12 8a4.200 4.200 0 0 1 8 1.500C20 15 12 20 12 20z"/>', lazer: '<path d="M4 7.500h16v3a1.600 1.600 0 0 0 0 3.200v3H4v-3a1.600 1.600 0 0 0 0-3.200zM14 7.500v9.200"/>', compras: '<path d="M6 8.500h12l1 11.500H5zM9 8.500a3 3 0 0 1 6 0"/>', assinaturas: '<path d="M5 11a7 7 0 0 1 12-4l2 2M19 4.500V9h-4.500M19 13a7 7 0 0 1-12 4l-2-2M5 19.500V15h4.500"/>', educacao: '<path d="M12 7c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5.500C17 5 14 5.500 12 7zM12 7v12.500"/>', trabalho: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>', impostos: '<path d="M6 3.500h8.500L18 7v13.500H6zM9 12h6M9 16h6"/>', outros: '<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3"/>', salario: '<rect x="3" y="6.500" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.200"/>', servicos: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>', rendimentos: '<path d="M4 17l5-5 4 3 7-8M15.500 7H20v4.500"/>', "outras-entradas": '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>' }; IC.moradia = IC.casa;
// O selo colorido de cada linha: a categoria do gasto ou o banco da fatura.
Object.assign(IC, { "g-comida": IC["comer-fora"], "g-transporte": IC.transporte, "g-lazer": IC.lazer, "g-saude": IC.saude, "g-compras": IC.compras, "g-outros": IC.outros });
const selo = (id, k) => `<i class="tl" style="${kk(k || corDe(id))}">${ic(IC[id] ? id : "outros")}</i>`;
const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;


// ---------- número que rola ----------
const digito = (c) => (/\d/.test(c) ? `<span class="dg"><b>0</b><i style="--d:${c}">${"0123456789".split("").map((x) => `<u>${x}</u>`).join("")}</i></span>` : `<span>${c}</span>`);
function rola(el, v, rapido) {
  const s = oculto ? "••••" : num(v), [a, b] = s.split(","), forma = (v < 0 ? "-" : "") + s.replace(/\d/g, "0"); el.setAttribute("aria-label", oculto ? "Valor escondido" : rs(v)); el.style.setProperty("--t", rapido ? ".3s" : "1.1s");
  if (el.dataset.forma !== forma) { el.dataset.forma = forma; const z = !calmo.matches && !rapido, d = (t) => [...t].map((c) => digito(z && /\d/.test(c) ? "0" : c)).join("");
    el.innerHTML = `<small aria-hidden="true">${v < 0 && !oculto ? "−" : ""}R$</small><span aria-hidden="true" style="display:flex">${d(a)}</span>${b ? `<span class="cts" aria-hidden="true" style="display:flex">,${d(b)}</span>` : ""}`; if (z) el.offsetWidth; }
  const ds = s.replace(/\D/g, ""); $$(".dg>i", el).forEach((i, n) => i.style.setProperty("--d", ds[n]));
}

// ---------- texto, lista e luz da moeda ----------
const dentro = (id) => { const a = acc(id); return !!a && a.inTotal !== false; };
const movimentos = (date) => X.all.filter((t) => t.date === date && (!t.cardId || t.type === "pay") && !(t.type === "transfer" && dentro(t.accountId) === dentro(t.toId)));
// Junta os gastos de um mês nos grupos. O Início e a tela Gastos usam a mesma conta.
function separa(m) {
  const t = C.monthTotals(X, m, S.prefs.mode), G = new Map(); for (const x of X.all) if (C.spendMonth(x, S.prefs.mode) === m && C.signedSpend(x)) { const g = Grupos.de(x.categoryId); if (!G.has(g.id)) G.set(g.id, { id: g.id, nome: g.nome, cor: Tema.grupo(g.id), v: 0, tx: [] }); const o = G.get(g.id); o.v += C.signedSpend(x); o.tx.push(x); }
  return { t, L: [...G.values()].sort((a, b) => b.v - a.v) };
}
function gastos() {
  const r = separa(MES); T = r.t; CATS = r.L;
  if (filtro && !CATS.some((c) => c.id === filtro)) filtro = "";
}


function texto(rapido) {
  const p = PTS[dia - 1], f = $("#frase");
  if (verso) { const c = CATS.find((c) => c.id === filtro), ant = C.monthTotals(X, C.addMonths(MES, -1), S.prefs.mode).spend, d = T.spend - ant;
    rola($("#valor"), c ? c.v : T.spend, rapido); f.textContent = c ? `${c.nome}, ${pct(c.v / T.spend)} de ${mes(MES)}` : d ? `${rs(Math.abs(d))} a ${d > 0 ? "mais" : "menos"} que em ${mes(C.addMonths(MES, -1))}` : `Igual a ${mes(C.addMonths(MES, -1))}`;
  } else { rola($("#valor"), p.value, rapido); const mv = movimentos(p.date), t = mv[0], fim = PTS.at(-1).value;
    f.textContent = dia === HJ ? (fim === p.value ? "Hoje" : `Hoje. ${cap(mes(MES))} termina com ${rs(fim)}`) : `${curto(p.date)}${t ? `. ${t.desc}${mv.length > 1 ? ` e mais ${mv.length - 1}` : ""}` : p.future ? ", previsto" : p.date < desde() ? ", antes do seu cadastro" : ""}`; }
}
const desde = () => vivas().reduce((m, a) => (a.since < m ? a.since : m), HOJE);
const quando = (d) => { const n = C.daysBetween(HOJE, d); return n < 0 ? "atrasado" : n === 0 ? "hoje" : n === 1 ? "amanhã" : n < 7 ? `em ${n} dias` : curto(d); };
function lista() {
  const el = $("#lista"), n = todas ? 99 : 3; el.className = verso && filtro ? "tem" : ""; FILA = C.upcoming(X, C.addDays(HOJE, 30)); const L = verso ? CATS : FILA;
  el.innerHTML = (verso ? L.slice(0, n).map((c, i) => `<button class="li cat" data-cat="${h(c.id)}" aria-pressed="${c.id === filtro}" style="--i:${i};${kk(c.cor)}">${selo(c.id, c.cor)}<span>${h(c.nome)}<em class="bar" style="--v:${Math.max(0, c.v / (CATS[0].v || 1))}"></em></span><span class="n">${rs(c.v)}</span></button>`)
    : L.slice(0, n).map((e, i) => { const f = e.kind === "invoice", t = e.tx, nome = f ? `Fatura ${e.inv.card.name}` : t.desc, v = f ? -e.delta : t.amount, ent = !f && t.type === "in", rot = ent ? "Marcar como recebido" : "Marcar como pago";
      return `<div class="li" style="--i:${i}">${f ? `<i class="tl" style="${pele(banco(e.inv.card))}">${marca(banco(e.inv.card))}</i>` : selo(t.categoryId)}<span>${h(nome)}<small>${quando(e.date)}</small></span><span class="n${ent ? " ent" : ""}">${ent ? "+" : ""}${rs(v)}</span><button class="ok" data-paga="${i}"${f && e.inv.open <= 0 ? " disabled" : ""} aria-label="${rot}: ${h(nome)}, ${rs(v)}"><svg viewBox="0 0 30 30" aria-hidden="true"><circle class="aro" cx="15" cy="15" r="12"/><circle class="enche" cx="15" cy="15" r="13"/><path class="vis" d="M9.500 15.500l4 4 7.500-8.500"/></svg></button></div>`; })).join("")
    + (L.length > 3 ? `<button class="todos" data-todas>${todas ? "Ver menos" : "Ver todos"}</button>` : L.length ? "" : `<p class="vazio">${verso ? "Nenhum gasto neste mês" : "Nada a pagar nos próximos 30 dias"}</p>`) + (REAL ? "" : '<p class="fim">Isto é um exemplo, com dados inventados. Ele sai quando você cadastrar o primeiro cartão.</p>');
}
// ---------- o mês em colunas: um bloco de cor ligado à moeda ----------
let pintado = "";
// Põe na tela as cores escolhidas: carteira, bloco do mês e botões. No lado Gastos os três usam a mesma cor.
function cores() { const f = CATS.find((c) => c.id === filtro), a = Tema.atual, viva = f ? f.cor : verso && !a.iguais ? a.gastos : a.destaque, s = document.body; $("#carteira").classList.toggle("tinge", viva !== a.destaque); Tema.couro(s, a.carteira); /* a carteira só muda na opção Carteira */ Tema.sobre(s, "viva", viva, "v"); return viva; }
function bloco() {
  const el = $("#mes"), n = PTS.length, f = CATS.find((c) => c.id === filtro), cor = cores();
  if (el.dataset.n !== String(n)) { el.dataset.n = n; el.innerHTML = `<div class="tinta"></div><div class="soma"><button data-lado="0"><small>Entradas de ${mes(MES)}</small><b class="n"></b></button><button data-lado="1"><small>Gastos de ${mes(MES)}</small><b class="n"></b></button></div><div class="cols" id="dial" role="slider" tabindex="0" aria-label="Dia do mês. Use as setas"><div class="fio"><span></span></div>${PTS.map((p, i) => `<i style="--i:${i}"${p.future ? ' class="vem"' : ""}><u></u></i>`).join("")}</div><div class="regua" aria-hidden="true"><span>1</span><span>${Math.round(n / 2)}</span><span>${n}</span></div>`; }
  const [a, b] = $$(".soma b", el); a.textContent = rs(T.income); b.textContent = rs(T.spend); $$(".soma button", el).forEach((x, i) => x.classList.toggle("on", i === +verso));
  const G = Array(n).fill(0); CATS.forEach((c) => (!f || c === f) && c.tx.forEach((t) => (G[+t.date.slice(8) - 1] += C.signedSpend(t)))); G.forEach((v, i) => (G[i] = v + (G[i - 1] || 0))); el.G = G; // gasto somado até cada dia
  const V = verso ? G : PTS.map((p) => p.value), lo = Math.min(0, ...V), hi = Math.max(1, ...V); $$(".cols>i", el).forEach((c, i) => c.style.setProperty("--v", V[i] === 0 ? 0 : Math.max(0.03, (V[i] - lo) / (hi - lo)).toFixed(3)));
  // A cor nova se espalha a partir de onde a pessoa tocou.
  if (pintado && pintado !== cor && !calmo.matches && tela === "inicio") { const t = $(".tinta", el), r = el.getBoundingClientRect(), x = Math.max(0, Math.min(r.width, toque.x - r.left)), y = Math.max(0, Math.min(r.height, toque.y - r.top)); t.style.cssText = `background:${cor};left:${x}px;top:${y}px;width:${2.1 * Math.hypot(r.width, r.height)}px`; t.getAnimations().forEach((q) => q.cancel());
    t.animate([{ transform: "translate(-50%,-50%) scale(0)" }, { transform: "translate(-50%,-50%) scale(1)" }], { duration: 620, easing: "cubic-bezier(.3,.7,.2,1)" }).onfinish = () => { el.style.backgroundColor = cor; t.style.cssText = ""; }; }
  else el.style.backgroundColor = cor;
  pintado = cor; fio(dia);
}
const toque = { x: 0, y: 0 }; addEventListener("pointerdown", (e) => { toque.x = e.clientX; toque.y = e.clientY; }, { capture: true, passive: true });
function fio(d) { const el = $("#mes"), t = $(".fio", el); if (!t) return; const p = PTS[d - 1]; t.style.setProperty("--x", (d - 0.5) / PTS.length); t.firstChild.textContent = verso ? `${rs(el.G[d - 1])} até ${d === HJ ? "hoje" : curto(p.date)}` : d === HJ ? "Hoje" : curto(p.date); t.classList.toggle("dir", d > PTS.length * 0.7); t.classList.toggle("esq", d < PTS.length * 0.3); $$(".cols>i", el).forEach((c, i) => c.classList.toggle("on", i === d - 1)); }
const mb = $("#mes"), noDia = (e) => { const c = $(".cols", mb); if (!c || !e.target.closest(".cols")) return; const r = c.getBoundingClientRect(), d = Math.max(1, Math.min(PTS.length, Math.ceil((e.clientX - r.left) / r.width * PTS.length))); clearTimeout(volta); if (verso) fio(d); else vaiDia(d); };
mb.addEventListener("pointermove", noDia); mb.addEventListener("pointerdown", noDia); mb.addEventListener("pointerleave", () => { if (verso) fio(HJ); else volta = setTimeout(hojeDeNovo, 500); });
const angulos = () => { const d = $("#dial"); if (!d) return; d.setAttribute("aria-valuemin", 1); d.setAttribute("aria-valuemax", PTS.length); d.setAttribute("aria-valuenow", dia); d.setAttribute("aria-valuetext", `${curto(PTS[dia - 1].date)}, ${rs(PTS[dia - 1].value)}`); };
function linha() { const b = $(`.lados [data-lado="${+verso}"]`), i = $(".lados i"); i.style.setProperty("--p", b.offsetLeft + "px"); i.style.setProperty("--w", b.offsetWidth + "px"); }
function vaiDia(n) { n = Math.max(1, Math.min(PTS.length, n)); if (n === dia) return; if (verso) vira(false); dia = n; texto(true); fio(dia); angulos(); }
function vira(v) { if (v === verso) return; document.body.classList.remove("quieta"); verso = v; todas = false; filtro = ""; dia = HJ; $("#carteira").classList.toggle("gastos", v); $$(".lados button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.lado === +v)); linha(); bloco(); texto(); lista(); angulos(); }
function filtra(id) { filtro = filtro === id ? "" : id; $("#lista").className = filtro ? "tem" : ""; $$("[data-cat]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === filtro)); bloco(); texto(); }

let volta;
const setas = (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key], n = d ? dia + d : e.key === "Home" ? 1 : e.key === "End" ? 99 : 0; if (n) { e.preventDefault(); clearTimeout(volta); vaiDia(n); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); vira(!verso); } };
$("#mes").addEventListener("keydown", (e) => e.target.id === "dial" && setas(e)); function hojeDeNovo() { if (dia !== HJ) { dia = HJ; texto(); fio(dia); angulos(); } }

let fotoI = window.Investe.foto();
// Só grava o que passa na mesma conferência usada para abrir os dados.
function salva() {
  const I = window.Investe; if (I.foto() !== fotoI && !I.grava()) return false; fotoI = I.foto(); if (!REAL) return true; if (TRAVA) return false;
  try { Store.save(Store.validate(JSON.parse(JSON.stringify(S)))); return true; } catch (e) { console.error(e); return false; }
}
function guarda(msg, fn) {
  const antes = JSON.stringify(S), era = REAL, inv = Investe.foto(); fn();
  if (!salva()) { S = JSON.parse(antes); REAL = era; Investe.volta(inv); salva(); tudo(); return avisa("Não consegui gravar neste navegador. Nada mudou."); }
  tudo(); avisa(msg, () => { S = JSON.parse(antes); Investe.volta(inv); if (era !== REAL) { REAL = era; Store.clear(); } salva(); tudo(); avisa("Desfeito"); });
}
// O primeiro cadastro troca o exemplo pelos dados da pessoa.
function comeca() { if (!REAL) { S = Store.blank(); REAL = true; } }
function paga(b) {
  const e = FILA[+b.dataset.paga]; if (b.classList.contains("foi")) return; const li = b.closest(".li"), f = e.kind === "invoice"; b.classList.add("foi"); li.style.height = li.offsetHeight + "px"; li.offsetWidth; li.classList.add("sai"); li.style.height = "";
  if (f && !temConta(e.inv.card)) { b.classList.remove("foi"); li.classList.remove("sai"); return; } nota(!f && e.tx.type === "in");
  setTimeout(() => guarda(f ? `Fatura ${e.inv.card.name} paga` : e.tx.type === "in" ? `${e.tx.desc} recebido` : `${e.tx.desc} resolvido`, () => {
    if (f) S.tx.push(pagamento(e.inv));
    else { const { virtual, ...r } = e.tx, i = S.tx.findIndex((t) => t.id === r.id), novo = { ...r, paid: true, paidOn: HOJE }; i < 0 ? S.tx.push(novo) : (S.tx[i] = novo); }
  }), calmo.matches ? 0 : 880);
}


function tudo() { document.body.classList.remove("quieta"); X = C.build(S, HOJE); PTS = C.monthLine(X, MES).pts; gastos(); bloco(); texto(); faixa(); lista(); angulos(); outras(); }
// As telas escondidas são montadas depois, com a tela já parada, ou na hora em que a pessoa abre.
const VELHA = { cartoes: true, contas: true, gastos: true, investimentos: true }, FUNDO = Object.keys(VELHA); let preparo;
function outras() { envelhece(); clearTimeout(preparo); const uma = (n) => { preparo = setTimeout(() => { abreTela(FUNDO[n]); if (FUNDO[n + 1]) uma(n + 1); }, n ? 200 : 1300); }; uma(0); }
function envelhece() { FUNDO.forEach((t) => (VELHA[t] = true)); abreTela(tela); }
function abreTela(t) { if (!VELHA[t]) return; VELHA[t] = false; ({ cartoes: telaCartoes, contas: telaContas, gastos: telaGastos, investimentos: () => window.Investir.tela() })[t](); }

// ---------- novo lançamento ----------
const D = $("#lancar"); let F;
function abre(com, modo) { if (!vivas().length && !cartoes().length) { avisa("Cadastre um cartão ou uma conta primeiro"); return cadastra("cartao"); }
  const g = tela === "gastos" && Grupos.lista.find((x) => x.id === FX.grupo); F = { tipo: modo || "out", v: 0, cat: g ? g.cats[0] : "mercado", base: g ? g.cats[0] : "outros", com }; monta(); D.classList.remove("fecha"); D.showModal(); const q = $("#qt"); q.focus(); q.setSelectionRange(9, 9); }
function monta() {
  const cs = S.categories.filter((c) => c.kind === F.tipo); if (!cs.some((c) => c.id === F.cat)) F.cat = cs[0].id;
  const on = F.tipo === "out" ? [...cartoes().map((c) => [c.id, c.name + " (cartão)"]), ...vivas().map((a) => [a.id, a.name])] : vivas().map((a) => [a.id, a.name]);
  D.innerHTML = `<form class="form" novalidate><div class="topinho"><div class="duo" style="--o:${F.tipo === "in" ? 1 : 0}" role="group" aria-label="Tipo">${[["out", "Saiu"], ["in", "Entrou"]].map(([k, n]) => `<button type="button" data-tipo="${k}" aria-pressed="${k === F.tipo}">${n}</button>`).join("")}</div><button type="button" class="redondo" data-fecha aria-label="Fechar">${ic("fecha")}</button></div>
  <label class="quanto">R$<input id="qt" inputmode="numeric" autocomplete="off" aria-label="Valor" aria-describedby="erro" value="${num(F.v)}"></label><p id="erro" role="alert" hidden>Digite um valor maior que zero.</p>
  <div class="campo"><div class="rot"><label for="ds">Descrição</label><span id="vai" role="status"></span></div><input id="ds" maxlength="60" autocomplete="off" placeholder="${F.tipo === "out" ? "Uber, padaria, cinema" : "Opcional"}"></div>
  <div class="tipos" role="group" aria-label="Categoria">${cs.map((c) => `<button type="button" data-tcat="${c.id}" style="${kk(corDe(c.id))}" aria-pressed="${c.id === F.cat}">${h(c.name)}</button>`).join("")}</div>
  <div class="campos"><label class="campo">${F.tipo === "out" ? "Pago com" : "Caiu em"}<select id="on">${on.map(([k, n]) => `<option value="${k}"${k === F.com ? " selected" : ""}>${h(n)}</option>`).join("")}</select></label><label class="campo" id="pc-l">Parcelas<select id="pc">${Array.from({ length: 24 }, (_, i) => `<option value="${i + 1}">${i ? `${i + 1} vezes` : "À vista"}</option>`).join("")}</select></label></div>
  <button class="cheio"><span>Lançar</span></button></form>`; brilha(); parcela();
}
// No celular o teclado abre por cima da página: o formulário sobe para o espaço livre e o Lançar fica à mostra.
const V = window.visualViewport;
function teclado() {
  const D = $("dialog[open]") || $("#painel:not([hidden])"); if (!V || !D) return; const H = document.documentElement.clientHeight, sobe = H - V.height > 120; D.style.setProperty("--tec", Math.max(0, Math.round(H - V.height - V.offsetTop)) + "px"); D.style.setProperty("--alt", Math.round(V.height) + "px"); D.classList.toggle("tecla", sobe); if (sobe) aparece(D);
}
// O campo em que se escreve fica sempre à vista, acima do botão.
function aparece(D) {
  const a = document.activeElement; if (!D.contains(a) || !a.matches("input,select,textarea")) return; let c = a.parentElement; while (c !== D && !/auto|scroll/.test(getComputedStyle(c).overflowY)) c = c.parentElement;
  const r = (a.closest("label") || a).getBoundingClientRect(), q = c.getBoundingClientRect(), b = $(".form>.cheio", D), pe = b ? Math.min(q.bottom, b.getBoundingClientRect().top - 24) : q.bottom - 10; if (r.bottom > pe) c.scrollTop += r.bottom - pe; else if (r.top < q.top + 10) c.scrollTop -= q.top + 10 - r.top;
}
document.addEventListener("focus", (e) => { const d = e.target.closest?.(".tecla"); if (d) { aparece(d); requestAnimationFrame(() => aparece(d)); } }, true);
if (V) ["resize", "scroll"].forEach((n) => V.addEventListener(n, teclado)); $$("dialog").forEach((d) => d.addEventListener("close", () => d.classList.remove("tecla")));
const parcela = () => { $("#pc-l").hidden = !cartao($("#on").value); };
D.addEventListener("change", (e) => { if (e.target.id === "on") parcela(); });
// Enquanto a pessoa escreve, a categoria se escolhe sozinha. Se ela tocar em uma, vale a dela.
function separaSozinho() {
  if (F.tipo !== "out" || F.mao) return; const t = $("#ds").value, c = Grupos.adivinha(t, S.tx), diz = cat(c) ? `Vai para ${cat(c).name}` : ""; if ($("#vai").textContent !== diz) { $("#vai").textContent = diz; $("#vai").style.setProperty("--k", corDe(c)); } const novo = cat(c) ? c : Grupos.limpa(t).trim().length > 2 ? F.base : F.cat; if (novo === F.cat || !cat(novo)) return; F.cat = novo;
  $$("[data-tcat]", D).forEach((x) => { const on = x.dataset.tcat === novo; x.setAttribute("aria-pressed", on); if (on && !calmo.matches) x.animate([{ scale: ".8" }, { scale: "1" }], { duration: 600, easing: MOLA }); }); brilha();
}
const brilha = () => D.style.setProperty("--luz", corDe(F.cat));
function fecha(d = D) { d.classList.add("fecha"); setTimeout(() => { d.close(); d.classList.remove("fecha"); }, calmo.matches ? 0 : 240); }
D.addEventListener("cancel", (e) => { e.preventDefault(); fecha(); });
D.addEventListener("click", (e) => { if (e.target === D) return fecha(); const b = e.target.closest("button"); if (!b) return; if ("fecha" in b.dataset) fecha();
  if (b.dataset.tcat) { F.cat = b.dataset.tcat; F.mao = true; $("#vai").textContent = ""; $$("[data-tcat]", D).forEach((x) => x.setAttribute("aria-pressed", x === b)); brilha(); }
  if (b.dataset.tipo && b.dataset.tipo !== F.tipo) { F.tipo = b.dataset.tipo; const ds = $("#ds").value; $(".duo", D).style.setProperty("--o", F.tipo === "in" ? 1 : 0); $$("[data-tipo]", D).forEach((x) => x.setAttribute("aria-pressed", x === b)); setTimeout(() => { monta(); $("#ds").value = ds; separaSozinho(); $(`[data-tipo=${F.tipo}]`, D).focus(); }, calmo.matches ? 0 : 320); } });
D.addEventListener("input", (e) => { if (e.target.id === "ds") return separaSozinho(); if (e.target.id !== "qt") return; F.v = Math.min(999999999, +e.target.value.replace(/\D/g, "")); e.target.value = num(F.v); $("#erro").hidden = true; });
D.addEventListener("submit", (e) => { e.preventDefault(); if (!F.v) { const q = $(".quanto", D); $("#erro").hidden = false; q.classList.remove("treme"); q.offsetWidth; q.classList.add("treme"); return $("#qt").focus(); }
  if (F.tipo === "in" && !vivas().length) { avisa("Cadastre a conta onde o dinheiro caiu"); fecha(); return setTimeout(() => cadastra("conta"), 280); }
  const o = $("#on").value, vezes = +$("#pc").value || 1, k = cartao(o), nome = $("#ds").value.trim() || cat(F.cat).name, base = { amount: F.v, date: HOJE, desc: nome, categoryId: F.cat }, id = () => "n" + Math.random().toString(36).slice(2); FX.mes = MES; fecha();
  setTimeout(() => { guarda(`${nome}, ${rs(F.v)}`, () => { if (k) S.tx.push(...C.buildInstallments(k, { ...base, count: vezes }, id)); else S.tx.push({ id: id(), type: F.tipo, accountId: o, paid: true, paidOn: HOJE, notes: "", ...base }); }); if (tela === "inicio") { scrollTo({ top: 0 }); nota(F.tipo === "in"); } }, calmo.matches ? 0 : 260); });
let sumir; function avisa(msg, desfaz) { clearTimeout(sumir); const a = $("#aviso"); a.innerHTML = `<div><span>${h(msg)}</span>${desfaz ? "<button>Desfazer</button>" : ""}</div>`; if (desfaz) $("button", a).onclick = desfaz; sumir = setTimeout(() => (a.innerHTML = ""), desfaz ? 7000 : 3500); }

// ---------- cartões ----------
const id0 = () => "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const FX = { cartao: "", fatura: "", conta: null, mes: MES, grupo: "", mais: false }; let tela = "inicio";
const pagamento = (inv) => ({ id: id0(), type: "pay", desc: "Pagamento de fatura", amount: inv.open, date: HOJE, cardId: inv.card.id, accountId: inv.card.accountId, invoice: inv.key, notes: "" });
function temConta(c) {
  if (acc(c.accountId)) return true;
  if (vivas().length) { cadastra("cartao", c.id); avisa("Escolha a conta que paga esta fatura"); } else { cadastra("conta"); avisa("Cadastre a conta que paga esta fatura"); }
  return false;
}
// Fatura já calculada não é calculada de novo enquanto os dados não mudam.
let ja = new Map(), jaX; const lembra = (k, fn) => { if (jaX !== X) { ja = new Map(); jaX = X; } if (!ja.has(k)) ja.set(k, fn()); return ja.get(k); };
const chaves = (c) => lembra("k" + c.id, () => [...new Set([...C.invoiceKeys(X, c), C.openInvoiceKey(c, HOJE)])].sort());
// A fatura que interessa agora: a primeira ainda em aberto ou, se não houver, a do mês.
const atual = (c) => lembra("f" + c.id, () => { const k = C.openInvoiceKey(c, HOJE); return C.invoice(X, c, chaves(c).find((x) => x < k && C.invoice(X, c, x).open > 0) || k); });
const marca = (b) => (b.logo ? `<img class="lg" src="${b.logo}" alt="" decoding="sync">` : "");
// Logotipo primeiro. O nome só aparece quando diz algo que o logotipo não diz, ou quando não há logotipo.
const resta = (b, nome) => { if (!b.logo) return nome; const m = nome.trim(), curto = b.nome.replace(/^Banco (?=Inter)| Bank$| Pactual$/, ""); for (const n of [b.nome, curto]) if ((m + " ").toLowerCase().startsWith(n.toLowerCase() + " ")) return m.slice(n.length).trim(); return m; };
const corpo = (b, nome, dir, e, d, final4) => { const t = resta(b, nome) || final4 || ""; return `<span class="cima"><span class="quem">${marca(b)}${t ? `<b>${h(t)}</b>` : ""}</span>${dir ? `<span class="n">${dir}</span>` : ""}</span><span class="baixo"><span class="n">${e}</span><span>${d}</span></span>`; };
// Dois cartões iguais do mesmo banco se distinguem pelo final.
const gemeo = (c) => (c.last4 && cartoes().some((k) => k !== c && k.name === c.name) ? c.last4 : "");
const pele = (b) => `--b:${b.cor};--t:${b.letra}`;
const final = (c) => (c.last4 ? `<i aria-hidden="true">••••</i> ${h(c.last4)}` : "");

// Os cartões moram na carteira: o primeiro na frente, os outros atrás, e no fundo o lugar do próximo.
function faixa() {
  const L = cartoes().slice(0, 5), n = L.length; $("#carteira").style.setProperty("--q", n + 1);
  $("#faixa").innerHTML = `<button class="novo${n ? "" : " so"}" data-cad="cartao" style="--p:0">${ic("mais")}<span>Cadastrar cartão</span></button>`
    + L.map((c, i) => { const f = atual(c); return `<button class="cc" data-abrec="${h(c.id)}" style="${pele(banco(c))};--p:${n - i}" aria-label="${h(c.name)}, fatura de ${rs(f.open)}">${corpo(banco(c), c.name, rs(f.open), final(c), "", gemeo(c))}</button>`; }).join("");
  costura();
}
// ---------- couro: desenhado uma vez, no tamanho exato; depois só se move ----------
let medida = "";
function costura() {
  const b = $(".bolso"), c = $(".couro"), W = b.offsetWidth, A = b.offsetHeight, F = c.offsetHeight; if (!W || medida === [W, A, F].join()) return; medida = [W, A, F].join();
  const n = (v) => +v.toFixed(1), m = W / 2, g = Math.min(80, W * 0.17);
  // o contorno do bolso, com o recorte do polegar; "i" é a distância para dentro
  const bolso = (i) => { const r = 30 - i * 0.8, k = g + i * 0.55, p = W < 420 ? 16 : 24; return `M${i} ${n(i + r)}Q${i} ${i} ${n(i + r)} ${i}H${n(m - k)}C${n(m - k * 0.62)} ${i} ${n(m - k * 0.55)} ${i + p} ${n(m)} ${i + p}S${n(m + k * 0.62)} ${i} ${n(m + k)} ${i}H${n(W - i - r)}Q${n(W - i)} ${i} ${n(W - i)} ${n(i + r)}V${n(A - i - r)}Q${n(W - i)} ${n(A - i)} ${n(W - i - r)} ${n(A - i)}H${n(i + r)}Q${i} ${n(A - i)} ${i} ${n(A - i - r)}Z`; };
  const volta = (i, w, a) => { const r = 30 - i * 0.8; return `M${i} ${n(i + r)}Q${i} ${i} ${n(i + r)} ${i}H${n(w - i - r)}Q${n(w - i)} ${i} ${n(w - i)} ${n(i + r)}V${n(a - i - r)}Q${n(w - i)} ${n(a - i)} ${n(w - i - r)} ${n(a - i)}H${n(i + r)}Q${i} ${n(a - i)} ${i} ${n(a - i - r)}Z`; };
  const pontos = (d) => `<path class="sulco" d="${d}"/><path class="linha s" d="${d}"/><path class="linha" d="${d}"/>`;
  const svg = (cls, h, x) => `<svg class="${cls}" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}">${x}</svg>`, fora = bolso(0);
  $(".peca").innerHTML = svg("sombra", A, `<path d="${fora}"/>`) + svg("base", A, `<path class="lado" d="${fora}" transform="translate(0 5)"/><path class="pele" d="${fora}"/>`) + `<div class="grao" style="clip-path:path('${fora}')"></div>`
    + svg("", A, `<defs><linearGradient id="lz" x1="0" y1="0" x2=".18" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".3" stop-color="#fff" stop-opacity=".05"/><stop offset=".62" stop-color="#140e20" stop-opacity="0"/><stop offset="1" stop-color="#140e20" stop-opacity=".2"/></linearGradient><clipPath id="cb"><path d="${fora}"/></clipPath></defs><path d="${fora}" fill="url(#lz)"/><g clip-path="url(#cb)"><path class="quina e" d="${fora}" transform="translate(0 -1.500)"/><path class="quina" d="${fora}" transform="translate(0 1.200)"/></g><path class="dobra" d="${bolso(8)}"/><path class="dobra l" d="${bolso(8)}" transform="translate(0 1.200)"/>${pontos(bolso(W < 420 ? 11 : 14))}`);
  c.innerHTML = `<div class="grao"></div>` + svg("", F, `<path class="quina" d="${volta(1, W, F)}"/>${pontos(volta(11, W, F))}`);
}
// Dinheiro que entra cai na carteira; dinheiro que sai pula para fora.
function nota(entrou) {
  if (calmo.matches || tela !== "inicio") return; const N = $(".notas"), b = $(".bolso");
  [0, 1].forEach((k) => { const e = document.createElement("i"); e.className = entrou ? "" : "sai"; e.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/></svg>'; N.append(e); const lado = k ? 1 : -1, fora = { transform: `translate(${lado * 46}px,-250px) rotate(${lado * 16}deg)`, opacity: 0 }, meio = { transform: `translate(${lado * 30}px,-150px) rotate(${lado * 9}deg)`, opacity: 1 }, dentro = { transform: `translate(${lado * 14}px,30px) rotate(0deg)`, opacity: 1 };
    e.animate(entrou ? [fora, { ...meio, offset: 0.35 }, dentro] : [dentro, { ...meio, offset: 0.6 }, fora], { duration: 900, delay: k * 130, easing: "cubic-bezier(.4,0,.3,1)", fill: "both" }).onfinish = () => e.remove(); });
  b.animate([{ transform: "none" }, { transform: "translateY(7px) scale(1.012,.975)" }, { transform: "none" }], { duration: 620, delay: entrou ? 640 : 0, easing: MOLA });
}
const estado = (f) => (f.status === "vencida" ? `Venceu em ${curto(f.due)}` : f.status === "paga" ? `Paga. Venceria em ${curto(f.due)}` : f.status === "fechada" ? `Fechada. Vence em ${curto(f.due)}` : `Fecha em ${curto(f.close)} e vence em ${curto(f.due)}`);
function linhaTx(t, i, sinal) {
  const p = t.of ? `${t.n} de ${t.of}` : "", v = t.type === "in" || sinal > 0;
  return `<div class="li tx" style="--i:${Math.min(i, 8)}">${selo(t.categoryId)}<span>${h(t.desc)}<small>${[curto(t.boughtOn || t.date), p].filter(Boolean).join(", ")}</small></span><span class="n${v ? " ent" : ""}">${v ? "+" : ""}${rs(t.amount)}</span><button class="redondo" data-apaga="${h(t.id)}" aria-label="Excluir ${h(t.desc)}, ${rs(t.amount)}">${ic("fecha")}</button></div>`;
}
function telaCartoes() {
  const el = $("#t-cartoes"), L = cartoes(), arq = S.cards.filter((c) => c.archived); if (!L.some((c) => c.id === FX.cartao)) { FX.cartao = L[0]?.id || ""; FX.fatura = ""; }
  const c = cartao(FX.cartao), total = L.reduce((s, k) => s + atual(k).open, 0);
  el.innerHTML = `<header class="cab"><div><h2>Cartões</h2><p>${L.length ? `${rs(total)} em faturas` : "Nenhum cartão cadastrado"}</p></div><button class="cheio" data-cad="cartao" aria-label="Cadastrar cartão">${ic("mais")}<span>Cadastrar<em> cartão</em></span></button></header>`
    + (c ? `<div class="duas"><div class="esq"><div class="pilha" id="pilha"></div><div class="mesmo" id="hist"></div></div><div id="fatura"></div></div>` : `<div class="convite"><p>Escolha o banco, coloque o limite e os dias da fatura. O resto o Controle calcula.</p></div>`)
    + (arq.length ? `<div class="arq"><span>Arquivados</span>${arq.map((k) => `<button data-volta="${h(k.id)}">${h(k.name)}, trazer de volta</button>`).join("")}</div>` : "")
    + (REAL ? "" : `<p class="fim">Isto é um exemplo. Ele sai quando você cadastrar o primeiro cartão.</p>`);
  if (c) { pilha(); fatura(); }
}
// O cartão escolhido fica na frente da pilha, inteiro; os outros mostram só o nome.
function pilha(puxa) {
  const L = cartoes(), ordem = [...L.filter((c) => c.id !== FX.cartao), cartao(FX.cartao)], el = $("#pilha"); el.style.setProperty("--q", L.length - 1);
  if (el.children.length !== L.length) el.innerHTML = L.map((c) => { const f = atual(c); return `<button class="cc" data-pega="${h(c.id)}" style="${pele(banco(c))}" aria-label="${h(c.name)}, fatura de ${rs(f.open)}">${corpo(banco(c), c.name, rs(f.open), final(c), `Vence ${curto(f.due)}`, gemeo(c))}</button>`; }).join("");
  $$(".cc", el).forEach((b) => {
    const p = ordem.findIndex((c) => c.id === b.dataset.pega), de = getComputedStyle(b).translate; b.style.setProperty("--p", p); b.style.zIndex = p; b.setAttribute("aria-pressed", b.dataset.pega === FX.cartao);
    if (puxa === b.dataset.pega && !calmo.matches) { const y = parseFloat(de.split(" ")[1]) || 0, z = (L.length - 1) * 54; b.animate([{ translate: `0 ${y}px`, rotate: "0deg" }, { translate: `0 ${y - 88}px`, rotate: "-3deg", offset: 0.38, easing: "cubic-bezier(.3,0,.2,1)" }, { translate: `0 ${z}px`, rotate: "0deg" }], { duration: 620, easing: "cubic-bezier(.2,.8,.3,1)" }); }
  });
}
function fatura() {
  const c = cartao(FX.cartao), ks = chaves(c); if (!ks.includes(FX.fatura)) FX.fatura = atual(c).key;
  const f = C.invoice(X, c, FX.fatura), i = ks.indexOf(FX.fatura), b = banco(c), usado = C.cardUsed(X, c), q = c.limit ? Math.max(0, Math.min(1, usado / c.limit)) : 0, itens = f.items.filter((t) => t.type !== "pay" && C.counts(t, HOJE)).sort((a, z) => ((a.boughtOn || a.date) < (z.boughtOn || z.date) ? 1 : -1));
  $("#fatura").innerHTML = `<div class="meses"><button class="redondo" data-fat="${ks[i - 1] || ""}"${i ? "" : " disabled"} aria-label="Fatura anterior">${ic("volta")}</button><h3>Fatura de ${mes(FX.fatura)}</h3><button class="redondo" data-fat="${ks[i + 1] || ""}"${ks[i + 1] ? "" : " disabled"} aria-label="Próxima fatura">${ic("vai")}</button></div>
  <p class="grana n">${rs(f.status === "paga" ? f.total : f.open)}</p><p class="cinza${f.status === "vencida" ? " mal" : ""}">${estado(f)}</p>
  <div class="acoes">${f.open > 0 ? `<button class="cheio" data-pagaf><span>Pagar fatura</span></button>` : ""}<button class="leve" data-lancar="${h(c.id)}"><span>Lançar compra</span></button><button class="leve" data-cad="cartao" data-id="${h(c.id)}"><span>Editar</span></button></div>
  ${c.limit ? `<div class="limite" style="--v:${q};--k:${Bancos.acesa(b)}"><i></i></div><p class="pe"><span>${usado > c.limit ? `Passou ${rs(usado - c.limit)} do limite` : `${rs(c.limit - usado)} livres`}</span><span>de ${rs(c.limit)}</span></p>` : ""}
  <div class="itens">${itens.map((t, n) => linhaTx(t, n)).join("") || '<p class="vazio">Nenhuma compra nesta fatura</p>'}</div>`; historico(c, ks);
}
// As faturas do cartão em colunas: toque em uma para abrir.
function historico(c, ks) {
  const el = $("#hist"), i = ks.indexOf(FX.fatura), cabem = innerWidth < 360 ? 5 : 6, ini = Math.max(0, Math.min(i - 3, ks.length - cabem)), L = ks.slice(ini, ini + cabem), T = L.map((k) => Math.max(0, C.invoice(X, c, k).total)), hi = Math.max(1, ...T), qual = c.id + L.join(); el.hidden = L.length < 2;
  if (el.dataset.qual !== qual) { el.dataset.qual = qual; el.innerHTML = `<small>Faturas</small><div class="torres">${L.map((k, n) => `<button data-hist="${k}" style="--i:${n}"><span class="n"></span><i><u></u></i><em>${mes(k).slice(0, 3)}</em></button>`).join("")}</div>`; if (!calmo.matches) $$("u", el).forEach((u, n) => u.animate([{ transform: "translateY(110%)" }, { transform: "none" }], { duration: 700, delay: 120 + n * 55, easing: MOLA, fill: "backwards" })); }
  $$("[data-hist]", el).forEach((b, n) => { b.style.setProperty("--v", (T[n] ? Math.max(0.05, T[n] / hi) : 0).toFixed(3)); b.setAttribute("aria-pressed", L[n] === FX.fatura); b.setAttribute("aria-label", `Fatura de ${mes(L[n])}, ${rs(T[n])}`); b.firstChild.textContent = oculto ? "••••" : Math.round(T[n] / 100).toLocaleString("pt-BR"); });
}
function apaga(id) {
  const t = X.all.find((x) => x.id === id); if (!t) return; const resto = t.series && t.of > t.n;
  guarda(resto ? `${t.desc}: tirei esta parcela e as próximas` : `${t.desc} excluído`, () => {
    if (t.ruleId) { const r = S.rules.find((x) => x.id === t.ruleId); if (r) (r.skip ||= []).push(C.monthOf(t.date)); }
    S.tx = S.tx.filter((x) => (t.series ? !(x.series === t.series && x.n >= t.n) : x.id !== id));
  });
}

// ---------- contas ----------
function telaContas() {
  const el = $("#t-contas"), L = vivas(), arq = S.accounts.filter((a) => a.archived), saldo = (a) => C.balanceAt(X, a, HOJE), soma = L.reduce((s, a) => s + Math.max(0, saldo(a)), 0) || 1; if (FX.conta === null) FX.conta = innerWidth >= 1000 ? L[0]?.id || "" : ""; const aberta = L.some((a) => a.id === FX.conta);
  el.innerHTML = `<header class="cab"><div><h2>Contas</h2><p>${L.length ? `${rs(L.reduce((s, a) => s + saldo(a), 0))} ao todo` : "Nenhuma conta cadastrada"}</p></div><button class="cheio" data-cad="conta" aria-label="Cadastrar conta">${ic("mais")}<span>Cadastrar<em> conta</em></span></button></header>`
    + (L.length ? `<div class="potes">${L.map((a, i) => { const b = banco(a), v = Math.max(0, saldo(a)); return `<button class="pote" data-segue="${h(a.id)}" aria-pressed="${a.id === FX.conta}" style="${pele(b)};--g:${Math.max(0.12, v / soma).toFixed(3)};--i:${i}" aria-label="${h(a.name)}, ${pct(v / soma)} do total">${b.logo ? marca(b) : `<span class="nm">${h(a.name)}</span>`}<b class="n">${pct(v / soma)}</b></button>`; }).join("")}</div>` : "") + '<div class="contas">'
    + L.map((a, i) => { const on = a.id === FX.conta, b = banco(a), mv = on ? X.all.filter((t) => (t.accountId === a.id || t.toId === a.id) && C.effect(t, a.id) && (t.paid || t.type === "pay" || t.type === "adjust")).reverse().slice(0, 8) : [];
      return `<div class="conta" style="--i:${i}"><button class="ct" data-conta="${h(a.id)}" aria-expanded="${on}"><i style="${pele(b)}">${marca(b)}</i><span>${h(a.name)}<small>${h(b.nome && b.nome !== a.name ? b.nome : a.inTotal === false ? "Fora do saldo" : "")}</small></span><span class="n">${rs(saldo(a))}</span></button>${on ? `<div class="dentro">${mv.map((t, n) => { const e = C.effect(t, a.id); return t.type === "in" || t.type === "out" ? linhaTx(t, n, e) : `<div class="li tx" style="--i:${n}">${selo("assinaturas", COR.ameixa)}<span>${h(t.desc)}<small>${curto(t.date)}</small></span><span class="n${e > 0 ? " ent" : ""}">${e > 0 ? "+" : ""}${rs(Math.abs(e))}</span><span></span></div>`; }).join("") || '<p class="vazio">Nenhum movimento ainda</p>'}<div class="acoes"><button class="leve" data-lancar="${h(a.id)}"><span>Lançar</span></button><button class="leve" data-cad="conta" data-id="${h(a.id)}"><span>Editar conta</span></button></div></div>` : ""}</div>`; }).join("") + ((L.length - aberta) % 2 ? `<button class="novo outra" data-cad="conta">${ic("mais")}<span>Cadastrar conta</span></button>` : "") + "</div>"
    + (arq.length ? `<div class="arq"><span>Arquivadas</span>${arq.map((k) => `<button data-volta="${h(k.id)}">${h(k.name)}, trazer de volta</button>`).join("")}</div>` : "");
}

// ---------- gastos: o mês vira um mapa de cor, cada grupo com o tamanho do que custou ----------
let GG = { t: null, L: [] };
// Do primeiro mês com gasto até o último que já tem algo previsto.
const mesesG = () => lembra("meses", () => { const s = new Set([MES]); for (const x of X.all) if (C.signedSpend(x)) s.add(C.spendMonth(x, S.prefs.mode)); return [...s].sort().filter((m) => m <= C.addMonths(MES, 11)); });
const nomeMes = (m) => mes(m) + (m.slice(0, 4) === MES.slice(0, 4) ? "" : ` de ${m.slice(0, 4)}`);
function telaGastos() {
  const el = $("#t-gastos"), tem = vivas().length + cartoes().length;
  if (!$("#mapa") || !tem) el.innerHTML = `<header class="cab"><div><h2>Gastos</h2><p>${tem ? "Toque em um grupo para abrir" : "Nenhum gasto ainda"}</p></div><button class="cheio" data-lancar data-modo="out" aria-label="Lançar gasto">${ic("mais")}<span>Lançar<em> gasto</em></span></button></header>`
    + (tem ? `<div class="duas"><div class="esq"><div class="meses" id="gmeses"></div><p class="grana n" id="gvalor" role="img"></p><p class="cinza" id="gfrase" aria-live="polite"></p><div id="mapa" role="group" aria-label="Grupos de gasto"></div></div><div id="glista"></div></div>` : '<div class="convite"><p>Cadastre um cartão ou uma conta. Depois, cada gasto que você lançar já cai no grupo certo.</p></div>');
  if (tem) pintaGastos(tela !== "gastos");
}
function pintaGastos(quieto) {
  const M = mesesG(); if (!M.includes(FX.mes)) FX.mes = MES; GG = separa(FX.mes); if (!GG.L.some((g) => g.id === FX.grupo)) FX.grupo = "";
  const i = M.indexOf(FX.mes), g = GG.L.find((x) => x.id === FX.grupo), seta = (n, ico, nome) => `<button class="redondo" data-gmes="${M[n] || ""}"${M[n] ? "" : " disabled"} aria-label="${nome}">${ic(ico)}</button>`, foco = document.activeElement?.closest("#gmeses") ? document.activeElement.getAttribute("aria-label") : "";
  $("#gmeses").innerHTML = `${seta(i - 1, "volta", "Mês anterior")}<h3>${cap(nomeMes(FX.mes))}</h3>${seta(i + 1, "vai", "Próximo mês")}`; if (foco) ($(`#gmeses [aria-label="${foco}"]:not(:disabled)`) || $("#gmeses button:not(:disabled)"))?.focus({ preventScroll: true });
  rola($("#gvalor"), g ? g.v : GG.t.spend, quieto || calmo.matches);
  const ant = C.addMonths(FX.mes, -1), a = M.includes(ant) ? C.monthTotals(X, ant, S.prefs.mode).spend : 0, d = GG.t.spend - a;
  $("#gfrase").textContent = g ? `${g.nome}, ${pct(Math.max(0, g.v) / (GG.t.spend || 1))} de ${mes(FX.mes)}` : FX.mes > MES ? "Já previsto para o mês" : !a ? "Primeiro mês com gastos" : d ? `${rs(Math.abs(d))} a ${d > 0 ? "mais" : "menos"} que em ${mes(ant)}` : `Igual a ${mes(ant)}`;
  blocos(quieto); listaGastos();
}
function blocos(quieto) {
  const el = $("#mapa"), nada = !GG.L.length; el.classList.toggle("tem", !!FX.grupo); el.classList.toggle("nada", nada);
  $$("[data-grupo]", el).forEach((b) => { if (!GG.L.some((g) => g.id === b.dataset.grupo)) b.remove(); });
  for (const g of GG.L) {
    let b = $(`[data-grupo="${g.id}"]`, el); if (!b) { el.insertAdjacentHTML("beforeend", `<button data-grupo="${g.id}" class="novinho" style="${kk(g.cor)}">${ic(g.id)}<span><em>${h(g.nome)}</em><b class="n"></b></span><i class="n" aria-hidden="true"></i></button>`); b = el.lastElementChild; }
    const p = pct(Math.max(0, g.v) / (GG.t.spend || 1)); $("b", b).textContent = rs(g.v); $("i", b).textContent = p; b.setAttribute("aria-pressed", g.id === FX.grupo); b.setAttribute("aria-label", `${g.nome}, ${rs(g.v)}, ${p}`); el.append(b);
  }
  encaixa(quieto);
}
// Cada bloco tem a área do seu valor; os pequenos ganham um mínimo para caber o nome e o dedo.
function encaixa(seco) {
  const el = $("#mapa"), W = el?.offsetWidth, H = el?.offsetHeight; if (!W || !GG.L.length) return; const soma = GG.L.reduce((s, g) => s + Math.max(0, g.v), 0) || 1, R = Grupos.cabe(GG.L.map((g) => g.v / soma), W + 6, H + 6);
  if (seco) el.classList.add("seco"); GG.L.forEach((g, i) => { const b = $(`[data-grupo="${g.id}"]`, el), r = R[i], novo = b.classList.contains("novinho"); if (novo) b.style.transition = "none"; b.style.cssText = `${kk(g.cor)};left:${r.x.toFixed(1)}px;top:${r.y.toFixed(1)}px;width:${(r.w - 6).toFixed(1)}px;height:${(r.h - 6).toFixed(1)}px${novo ? ";transition:none" : ""}`; b.className = r.w > 170 && r.h > 130 ? "grande" : r.h < 90 ? "miudo baixo" : r.w < 134 || r.h < 100 ? "miudo" : ""; if (novo) { b.offsetWidth; b.style.transition = ""; if (!seco && !calmo.matches) b.animate([{ scale: ".6", opacity: 0 }, { scale: "1", opacity: 1 }], { duration: 520, easing: MOLA }); } });
  if (seco) { el.offsetWidth; el.classList.remove("seco"); }
}
const monteBlocos = () => { if (!calmo.matches) $$("#mapa [data-grupo]").forEach((b, i) => b.animate([{ scale: ".5", opacity: 0 }, { scale: "1", opacity: 1 }], { duration: 640, delay: 90 + i * 55, easing: MOLA, fill: "backwards" })); };
const ondeG = (t) => (t.cardId ? cartao(t.cardId)?.name : acc(t.accountId)?.name) || "";
function listaGastos() {
  const el = $("#glista"), g = GG.L.find((x) => x.id === FX.grupo), futuro = (t) => (t.date > HOJE ? 1 : 0), tx = (g ? g.tx : GG.L.flatMap((x) => x.tx)).slice().sort((a, b) => futuro(a) - futuro(b) || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)), n = FX.mais ? tx.length : 7, por = new Map(); if (g) for (const t of tx) { const c = cat(t.categoryId); por.set(c?.name || "Sem categoria", (por.get(c?.name || "Sem categoria") || 0) + C.signedSpend(t)); }
  el.innerHTML = `<h3>${g ? h(g.nome) : FX.mes > MES ? "Gastos previstos" : FX.mes === MES ? "Últimos gastos" : `Gastos de ${mes(FX.mes)}`}</h3>` + (por.size > 1 ? `<p class="partes">${[...por].sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span>${h(k)} <b class="n">${rs(v)}</b></span>`).join("")}</p>` : "")
    + `<div class="itens">${tx.slice(0, n).map((t, i) => { const v = C.signedSpend(t), p = [curto(t.date), futuro(t) && FX.mes === MES ? "previsto" : "", t.of ? `${t.n} de ${t.of}` : "", ondeG(t)].filter(Boolean).join(", "); return `<div class="gl"><button class="li gx" data-gtx="${h(t.id)}" aria-expanded="false" style="--i:${Math.min(i, 8)}">${selo(t.categoryId)}<span>${h(t.desc)}<small>${h(p)}</small></span><span class="n${v < 0 ? " ent" : ""}">${v < 0 ? "+" : ""}${rs(Math.abs(v))}</span></button></div>`; }).join("") || `<p class="vazio">Nenhum gasto em ${mes(FX.mes)}</p>`}</div>` + (tx.length > 7 ? `<button class="todos" data-gmais>${FX.mais ? "Ver menos" : `Ver todos os ${tx.length}`}</button>` : "") + (REAL ? "" : '<p class="fim">Isto é um exemplo, com dados inventados.</p>');
}
// Tocar em um gasto abre a troca de categoria ali mesmo.
function abreGasto(b) {
  const era = b.getAttribute("aria-expanded") === "true"; $$("#glista .muda").forEach((x) => x.remove()); $$("#glista [data-gtx]").forEach((x) => x.setAttribute("aria-expanded", false)); if (era) return; b.setAttribute("aria-expanded", true); const t = X.all.find((x) => x.id === b.dataset.gtx); if (!t) return;
  b.insertAdjacentHTML("afterend", `<div class="muda"><p>Mudar para</p><div class="tipos">${S.categories.filter((c) => c.kind === "out").map((c) => `<button data-gcat="${h(c.id)}" data-de="${h(t.id)}" style="${kk(corDe(c.id))}" aria-pressed="${c.id === t.categoryId}">${h(c.name)}</button>`).join("")}</div><button class="tira" data-apaga="${h(t.id)}">Excluir este gasto</button></div>`);
}
// A troca vale para todas as parcelas e, no gasto que se repete, para todos os meses.
function muda(id, para) {
  const t = X.all.find((x) => x.id === id); if (!t || t.categoryId === para) return;
  guarda(`${t.desc} agora é ${cat(para).name}`, () => { S.tx.forEach((x) => { if (x.id === id || (t.series && x.series === t.series) || (t.ruleId && x.ruleId === t.ruleId)) x.categoryId = para; }); if (t.ruleId) S.rules.forEach((x) => { if (x.id === t.ruleId) x.categoryId = para; }); });
}

// ---------- cadastro: escolhe o banco e o cartão se monta na frente da pessoa ----------
const K = $("#cadastro"); let N;
function cadastra(tipo, id) {
  const o = id ? (tipo === "cartao" ? cartao(id) : acc(id)) : null, b = o && banco(o);
  N = { tipo, id, banco: b, passo: o ? 2 : 1, certeza: false };
  if (o) Object.assign(N, tipo === "cartao" ? { nome: o.name, last4: o.last4 || "", limite: o.limit, fecha: o.closeDay, vence: o.dueDay, conta: o.accountId || "" } : { nome: o.name, saldo: C.balanceAt(X, o, HOJE), soma: o.inTotal !== false });
  else Object.assign(N, { nome: "", last4: "", limite: 0, fecha: "", vence: "", conta: vivas()[0]?.id || "", saldo: 0, soma: true });
  montaCad(); K.classList.remove("fecha"); if (!K.open) K.showModal(); K.scrollTop = 0; foca();
}
const duo = () => (N.id ? `<b class="tit">${N.tipo === "cartao" ? "Editar cartão" : "Editar conta"}</b>` : `<div class="duo" style="--o:${N.tipo === "conta" ? 1 : 0}" role="group" aria-label="O que cadastrar">${[["cartao", "Cartão"], ["conta", "Conta"]].map(([k, n]) => `<button type="button" data-ctipo="${k}" aria-pressed="${k === N.tipo}">${n}</button>`).join("")}</div>`);
const campo = (id, rot, html, cls = "") => `<label class="campo ${cls}" for="${id}">${rot}${html}</label>`;
const ent = (id, v, x = "") => `<input id="${id}" autocomplete="off" value="${h(v)}" ${x}>`;
function montaCad() {
  const topo = `<div class="topinho">${N.passo === 2 ? `<button type="button" class="redondo volta" data-passo1 aria-label="Escolher outro banco">${ic("volta")}</button>` : ""}${duo()}<button type="button" class="redondo" data-fechac aria-label="Fechar">${ic("fecha")}</button></div>`;
  if (N.passo === 1) { K.innerHTML = `<div class="form">${topo}<h2>De qual banco?</h2><div class="bancos">${Bancos.lista.map((b, i) => `<button type="button" data-banco="${i}" style="${pele(b)};--i:${i}" aria-label="${h(b.nome)}">${marca(b)}<span>${h(b.nome)}</span></button>`).join("")}<button type="button" data-banco="-1" style="--b:var(--alto2);--t:var(--giz);--i:17"><span>Outro</span></button></div></div>`; return; }
  const cartaoF = N.tipo === "cartao", b = N.banco, livre = !b.nome;
  K.innerHTML = `<form class="form" novalidate>${topo}<div class="cc" id="previa" aria-hidden="true"></div>
  ${livre ? `<div class="cores" role="group" aria-label="Cor">${Bancos.livres.map((c) => `<button type="button" data-cor="${c}" style="--k:${c}" aria-pressed="${c === b.cor}" aria-label="Cor ${c}"></button>`).join("")}</div>` : ""}
  <div class="campos">${campo("c-nome", cartaoF ? "Nome do cartão" : "Nome da conta", ent("c-nome", N.nome, `maxlength="28" placeholder="${h(b.nome || (cartaoF ? "Ex.: Cartão da loja" : "Ex.: Conta da empresa"))}"`), cartaoF ? "" : "toda")}
  ${cartaoF ? campo("c-final", "4 últimos números", ent("c-final", N.last4, 'inputmode="numeric" maxlength="4" placeholder="Opcional"')) + campo("c-limite", "Limite", ent("c-limite", N.limite ? num(N.limite) : "", 'inputmode="numeric" placeholder="0,00"')) + campo("c-conta", "Conta que paga", `<select id="c-conta"><option value="">Escolher depois</option>${vivas().map((a) => `<option value="${h(a.id)}"${a.id === N.conta ? " selected" : ""}>${h(a.name)}</option>`).join("")}</select>`) + campo("c-fecha", "Dia que fecha", ent("c-fecha", N.fecha, 'inputmode="numeric" maxlength="2" placeholder="1 a 31"')) + campo("c-vence", "Dia que vence", ent("c-vence", N.vence, 'inputmode="numeric" maxlength="2" placeholder="1 a 31"'))
    : campo("c-saldo", "Saldo de hoje", ent("c-saldo", N.saldo || N.id ? num(N.saldo) : "", 'inputmode="numeric" placeholder="0,00"'), "toda") + `<label class="liga"><input type="checkbox" id="c-neg"${N.saldo < 0 ? " checked" : ""}><i></i>Está no negativo</label><label class="liga"><input type="checkbox" id="c-soma"${N.soma ? " checked" : ""}><i></i>Somar no saldo da tela inicial</label>`}</div>
  <p class="dica" id="c-dica" aria-live="polite"></p><p id="c-erro" class="mal" role="alert" hidden></p>
  <button class="cheio"><span>${N.id ? "Salvar" : cartaoF ? "Cadastrar cartão" : "Cadastrar conta"}</span></button>${N.id ? `<button type="button" class="tira" data-tira>${cartaoF ? "Excluir cartão" : "Excluir conta"}</button>` : ""}</form>`;
  previa();
}
const dia31 = (v) => (/^\d{1,2}$/.test(v) && +v >= 1 && +v <= 31 ? +v : 0);
function previa() {
  const p = $("#previa"), b = N.banco, nome = N.nome.trim() || b.nome || (N.tipo === "cartao" ? "Seu cartão" : "Sua conta"), f = dia31(N.fecha), v = dia31(N.vence); p.style.cssText = pele(b);
  p.innerHTML = N.tipo === "cartao" ? corpo(b, nome, N.limite ? rs(N.limite) : "", final({ last4: N.last4.padEnd(N.last4 ? 4 : 0, "•") }), v ? `Vence dia ${v}` : "") : corpo(b, nome, "", rs(N.saldo), b.nome && b.nome !== nome ? h(b.nome) : "");
  const d = $("#c-dica"); d.textContent = N.tipo === "conta" ? "" : f && v ? `Uma compra feita hoje entra na fatura que vence em ${curto(C.invoiceDates({ closeDay: f, dueDay: v }, C.invoiceFor({ closeDay: f, dueDay: v }, HOJE)).due)}.` : "Os dois dias aparecem na fatura ou no aplicativo do banco.";
}
// O retângulo do banco escolhido cresce até virar o cartão.
function vaiPasso2(b, botao) {
  const de = botao.getBoundingClientRect(), trocou = N.banco; N.banco = b; N.passo = 2; if (trocou && N.nome === trocou.nome) N.nome = ""; montaCad(); K.scrollTop = 0; const p = $("#previa"), pra = p.getBoundingClientRect();
  if (!calmo.matches) { p.animate([{ transformOrigin: "0 0", transform: `translate(${de.left - pra.left}px,${de.top - pra.top}px) scale(${de.width / pra.width},${de.height / pra.height})` }, { transformOrigin: "0 0", transform: "none" }], { duration: 560, easing: "cubic-bezier(.2,.9,.25,1)" }); $$(".campos,.dica,.cheio,.cores", K).forEach((e, i) => e.animate([{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }], { duration: 420, delay: 160 + i * 50, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" })); }
  foca();
}
// No celular o teclado só sobe quando a pessoa toca no campo, para não tampar o cartão.
function foca() { const e = N.passo === 1 ? $("h2", K) : matchMedia("(pointer:coarse)").matches ? $(".form", K) : $("#c-nome"); if (e.id !== "c-nome") e.tabIndex = -1; e.focus({ preventScroll: true }); }
K.addEventListener("cancel", (e) => { e.preventDefault(); fecha(K); });
K.addEventListener("click", (e) => { if (e.target === K) return fecha(K); const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if ("fechac" in d) fecha(K); else if ("passo1" in d) { N.passo = 1; montaCad(); foca(); }
  else if (d.banco) vaiPasso2(d.banco === "-1" ? Bancos.de(Bancos.livres[0]) : Bancos.lista[+d.banco], b);
  else if (d.cor) { N.banco = Bancos.de(d.cor); $$("[data-cor]", K).forEach((x) => x.setAttribute("aria-pressed", x === b)); previa(); }
  else if (d.ctipo && d.ctipo !== N.tipo) { N.tipo = d.ctipo; $(".duo", K).style.setProperty("--o", N.tipo === "conta" ? 1 : 0); $$("[data-ctipo]", K).forEach((x) => x.setAttribute("aria-pressed", x === b)); if (N.passo === 2) setTimeout(() => { montaCad(); $(`[data-ctipo=${N.tipo}]`, K).focus(); }, calmo.matches ? 0 : 300); }
  else if ("tira" in d) tira(b); });
K.addEventListener("input", (e) => { const t = e.target, v = t.value, so = v.replace(/\D/g, ""); $("#c-erro").hidden = true; t.removeAttribute("aria-invalid");
  if (t.id === "c-nome") N.nome = v; else if (t.id === "c-final") N.last4 = t.value = so.slice(0, 4); else if (t.id === "c-fecha") N.fecha = t.value = so; else if (t.id === "c-vence") N.vence = t.value = so; else if (t.id === "c-conta") N.conta = v;
  else if (t.id === "c-limite") { N.limite = Math.min(9999999999, +so); t.value = N.limite ? num(N.limite) : ""; } else if (t.id === "c-saldo" || t.id === "c-neg") { const s = $("#c-saldo"), x = Math.min(99999999999, +s.value.replace(/\D/g, "")); N.saldo = $("#c-neg").checked ? -x : x; if (t === s) s.value = so ? num(x) : ""; } else if (t.id === "c-soma") N.soma = t.checked;
  previa(); });
function erro(id, msg) { const e = $("#c-erro"), c = $("#" + id); e.textContent = msg; e.hidden = false; c.setAttribute("aria-invalid", "true"); c.focus(); c.animate([{ translate: "0" }, { translate: "-8px" }, { translate: "6px" }, { translate: "0" }], { duration: calmo.matches ? 0 : 320 }); }
K.addEventListener("submit", (e) => { e.preventDefault(); const b = N.banco, nome = N.nome.trim() || b.nome, n = N, cd = dia31(N.fecha), dd = dia31(N.vence); if (!nome) return erro("c-nome", "Escreva um nome.");
  if (n.tipo === "cartao") {
    if (n.last4 && n.last4.length !== 4) return erro("c-final", "São 4 números, ou deixe vazio."); if (!cd) return erro("c-fecha", "Digite o dia em que a fatura fecha, de 1 a 31."); if (!dd) return erro("c-vence", "Digite o dia em que a fatura vence, de 1 a 31.");
    const o = { name: nome, last4: n.last4, limit: n.limite, closeDay: cd, dueDay: dd, accountId: n.conta || null, color: b.cor };
    fecha(K); depois(() => { const id = n.id || id0(); FX.cartao = id; FX.fatura = "";
      guarda(n.id ? `${nome} salvo` : `${nome} cadastrado`, () => {
        if (!n.id) { comeca(); if (!acc(o.accountId)) o.accountId = null; S.cards.push({ id, ...o }); return; }
        const k = cartao(id), mudou = k.closeDay !== cd || k.dueDay !== dd, pagas = new Set(C.invoiceKeys(X, k).filter((q) => C.invoice(X, k, q).paid > 0));
        if (mudou) for (const t of X.all) if (t.virtual && t.cardId === id && t.date <= HOJE) { const { virtual, ...r } = t; S.tx.push(r); }
        Object.assign(k, o); if (mudou) C.reflowInvoices(S.tx, k, pagas); });
      if (!n.id) { ir("cartoes"); chega(); } });
  } else {
    fecha(K); depois(() => { const id = n.id || id0(); FX.conta = id;
      guarda(n.id ? `${nome} salva` : `${nome} cadastrada`, () => {
        if (!n.id) { comeca(); S.accounts.push({ id, name: nome, bank: b.nome, kind: "corrente", color: b.cor, opening: n.saldo, since: HOJE, inTotal: n.soma }); S.cards.forEach((c) => (c.accountId ||= S.accounts.length === 1 ? id : null)); return; }
        const a = acc(id), dif = n.saldo - C.balanceAt(X, a, HOJE); Object.assign(a, { name: nome, bank: b.nome, color: b.cor, inTotal: n.soma });
        if (dif) S.tx.push({ id: id0(), type: "adjust", desc: "Ajuste de saldo", amount: dif, date: HOJE, accountId: id, categoryId: null, notes: "" }); });
      if (!n.id) ir("contas"); });
  } });
const depois = (fn) => setTimeout(fn, calmo.matches ? 0 : 250);
// Quem já tem história é arquivado, para as contas antigas não mudarem.
function tira(b) {
  const id = N.id, cartaoF = N.tipo === "cartao", o = cartaoF ? cartao(id) : acc(id), n = S.tx.concat(S.rules).filter((t) => (cartaoF ? t.cardId === id : t.accountId === id || t.toId === id)).length + (cartaoF ? 0 : S.cards.filter((c) => c.accountId === id).length);
  if (!N.certeza) { N.certeza = true; b.classList.add("certeza"); b.textContent = n ? "Tem histórico. Toque de novo para arquivar" : "Toque de novo para excluir"; return; }
  fecha(K); depois(() => guarda(n ? `${o.name} arquivad${cartaoF ? "o" : "a"}` : `${o.name} excluíd${cartaoF ? "o" : "a"}`, () => { if (n) { o.archived = true; if (!cartaoF) S.cards.forEach((c) => c.accountId === id && (c.accountId = null)); } else if (cartaoF) S.cards = S.cards.filter((c) => c.id !== id); else S.accounts = S.accounts.filter((a) => a.id !== id); }));
}
function chega() { const b = $(`#pilha [data-pega="${FX.cartao}"]`); if (b && !calmo.matches) b.animate([{ transform: "translateY(70px) scale(.9) rotate(5deg)", opacity: 0 }, { transform: "translateY(-10px) rotate(-1deg)", opacity: 1, offset: 0.6 }, { transform: "none" }], { duration: 760, easing: "cubic-bezier(.2,.8,.2,1)" }); }

// ---------- movimento: menu, botões, cartões e entradas ----------
function pilula(a) { const p = $(".menu .pil"), b = a || $(".menu .on"); if (b?.offsetWidth) { p.style.setProperty("--p", b.offsetLeft + "px"); p.style.setProperty("--w", b.offsetWidth + "px"); } }
$(".menu").addEventListener("pointerover", (e) => { const a = e.target.closest("a"); if (a) pilula(a); }); $(".menu").addEventListener("pointerleave", () => pilula());
addEventListener("pointerover", (e) => { const b = e.target.closest?.(".cheio,.leve,.novo"); if (!b || b.contains(e.relatedTarget)) return; const r = b.getBoundingClientRect(); b.style.setProperty("--x", e.clientX - r.left + "px"); b.style.setProperty("--y", e.clientY - r.top + "px"); }, { passive: true });
// O cartão inclina para onde o ponteiro está; o desenho dele não muda.
if (matchMedia("(hover:hover)").matches && !calmo.matches) { let cc = null, r, q = 0, x, y; const solta = () => { if (cc) cc.style.transform = ""; cc = null; };
  addEventListener("pointermove", (e) => { const b = e.target.closest?.("#pilha [aria-pressed=true]") || null; if (b !== cc) { solta(); cc = b; if (b) r = b.getBoundingClientRect(); } if (!cc) return; x = (e.clientX - r.left) / r.width - 0.5; y = (e.clientY - r.top) / r.height - 0.5; if (!q) q = requestAnimationFrame(() => { q = 0; if (cc) cc.style.transform = `perspective(700px) rotateX(${(-y * 11).toFixed(2)}deg) rotateY(${(x * 13).toFixed(2)}deg)`; }); }, { passive: true }); document.addEventListener("pointerleave", solta); }
const MOLA = getComputedStyle(document.documentElement).getPropertyValue("--mola").trim() || "ease-out", SAI = "cubic-bezier(.16,1,.3,1)";
const anda = (e, de, ms, delay = 0, easing = SAI) => { try { e?.animate([de, { opacity: 1, translate: "0 0", rotate: "0deg", scale: "1" }], { duration: ms, delay, easing, fill: "backwards" }); } catch (x) { e?.animate([de, { opacity: 1 }], { duration: ms, delay, fill: "backwards" }); } };
// Abertura: a carteira sobe, os cartões caem dentro dela, as colunas crescem.
function abertura() {
  if (calmo.matches) return; anda($(".topo"), { translate: "0 -30px", opacity: 0 }, 700);
  if (tela !== "inicio") return entra(tela, 0);
  anda($("#carteira"), { translate: "0 90px", opacity: 0 }, 900); guardaCartoes(330);
  anda($(".atalhos"), { translate: "0 26px", opacity: 0 }, 750, 520); anda($("#mes"), { translate: "0 60px", scale: ".95", opacity: 0 }, 850, 260); colunas(420); anda($("#lista"), { translate: "0 40px", opacity: 0 }, 800, 560);
}
const guardaCartoes = (delay) => $$("#faixa>*").forEach((e, i) => { const k = +e.style.getPropertyValue("--p"); e.animate([{ transform: `translateY(-190px) rotate(${k % 2 ? 9 : -9}deg)`, opacity: 0 }, { transform: "translateY(-150px) rotate(" + (k % 2 ? 5 : -5) + "deg)", opacity: 1, offset: 0.25 }, { transform: "none", opacity: 1 }], { duration: 720, delay: delay + k * 120, easing: "cubic-bezier(.3,.9,.3,1)", fill: "backwards" }); });
const colunas = (delay) => $$("#mes u").forEach((u, i) => u.animate([{ transform: "translateY(110%)" }, { transform: "none" }], { duration: 700, delay: delay + i * 14, easing: MOLA, fill: "backwards" }));
// Troca de tela: os blocos chegam do lado para onde a pessoa foi.
function entra(t, lado) {
  if (calmo.matches) return; const el = $("#t-" + t), B = t === "inicio" ? [$(".frente"), ...$(".costas").children] : [...el.children].flatMap((e) => (e.matches(".duas,.potes") ? [...e.children] : [e]));
  B.slice(0, 8).forEach((e, i) => anda(e, { translate: `${lado * 46}px ${lado ? 0 : 26}px`, opacity: 0 }, 520, i * 45)); if (t === "inicio") colunas(120);
}
// O cartão pequeno do início cresce até virar o cartão grande.
function cresce(de) { const b = $(`#pilha [data-pega="${FX.cartao}"]`); if (!b || calmo.matches) return; b.closest(".esq").getAnimations().forEach((a) => a.cancel()); const p = b.getBoundingClientRect();
  b.animate([{ transformOrigin: "0 0", transform: `translate(${de.left - p.left}px,${de.top - p.top}px) scale(${de.width / p.width},${de.height / p.height})` }, { transformOrigin: "0 0", transform: "none" }], { duration: 640, easing: "cubic-bezier(.2,.9,.25,1)" }); }

// ---------- troca de tela ----------
const TELAS = { inicio: "Início", cartoes: "Cartões", contas: "Contas", gastos: "Gastos", investimentos: "Investimentos" };
function ir(t, semHash) {
  if (!TELAS[t]) t = "inicio"; const mudou = t !== tela, ord = Object.keys(TELAS), lado = Math.sign(ord.indexOf(t) - ord.indexOf(tela));
  // O que já entrou uma vez não repete a entrada quando a pessoa volta para a tela.
  if (mudou) $$(".li,.cab,.grana,.conta,.limite i", $("#t-" + tela)).forEach((e) => (e.style.animation = "none"));
  if (mudou) document.body.classList.remove("quieta"); tela = t; for (const k in TELAS) $("#t-" + k).hidden = k !== t; document.title = t === "inicio" ? "Controle" : `${TELAS[t]}, Controle`;
  $$("[data-ir]").forEach((a) => { const on = a.dataset.ir === t; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  if (!semHash && location.hash.slice(1) !== t) history.pushState(null, "", "#" + t); if (mudou) { scrollTo({ top: 0, behavior: "instant" }); abreTela(t); if (t === "inicio") { linha(); costura(); } if (t === "gastos") encaixa(true); entra(t, lado); if (t === "gastos") monteBlocos(); if (t === "investimentos") Investir.entra(); } pilula();
}
addEventListener("popstate", () => ir(location.hash.slice(1), true));

// ---------- menu, cliques e abertura ----------
$(".menu").innerHTML = `<i class="pil" aria-hidden="true"></i><a href="#inicio" data-ir="inicio">Início</a><a href="#cartoes" data-ir="cartoes">Cartões</a><a href="#contas" data-ir="contas">Contas</a><a href="#gastos" data-ir="gastos">Gastos</a><a href="#investimentos" data-ir="investimentos">Investimentos</a><button class="mais" data-lancar aria-label="Novo lançamento">${ic("mais")}</button>`;
$(".barra").innerHTML = `<a href="#inicio" data-ir="inicio" aria-label="Início">${ic("casa")}</a><a href="#cartoes" data-ir="cartoes" aria-label="Cartões">${ic("cartao")}</a><a href="#contas" data-ir="contas" aria-label="Contas">${ic("contas")}</a><a href="#gastos" data-ir="gastos" aria-label="Gastos">${ic("gastos")}</a><a href="#investimentos" data-ir="investimentos" aria-label="Investimentos">${ic("rendimentos")}</a><button class="mais" data-lancar aria-label="Novo lançamento">${ic("mais")}</button>`;
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-ir],[data-lancar],[data-grupo],[data-gmes],[data-gtx],[data-gcat],[data-gmais],[data-cat],[data-paga],[data-todas],[data-lado],[data-cad],[data-abrec],[data-pega],[data-fat],[data-hist],[data-segue],[data-pagaf],[data-apaga],[data-conta],[data-volta],.marca,#olho"); if (!b) return; const d = b.dataset;
  if (b.id === "olho") { oculto = !oculto; b.setAttribute("aria-pressed", oculto); b.setAttribute("aria-label", oculto ? "Mostrar valores" : "Esconder valores"); bloco(); texto(); faixa(); lista(); angulos(); outras(); }
  else if (d.ir || b.classList.contains("marca")) { e.preventDefault(); ir(d.ir || "inicio"); } else if (d.lado) vira(d.lado === "1"); else if ("lancar" in d) abre(d.lancar, d.modo);
  else if (d.grupo) { FX.grupo = FX.grupo === d.grupo ? "" : d.grupo; FX.mais = false; pintaGastos(); } else if (d.gmes) { FX.mes = d.gmes; FX.mais = false; pintaGastos(); } else if (d.gtx) abreGasto(b); else if (d.gcat) muda(d.de, d.gcat); else if ("gmais" in d) { FX.mais = !FX.mais; listaGastos(); $("[data-gmais]")?.focus({ preventScroll: true }); } else if (d.cat) filtra(d.cat); else if (d.paga) paga(b); else if (d.cad) cadastra(d.cad, d.id);
  else if (d.abrec) { FX.cartao = d.abrec; FX.fatura = ""; VELHA.cartoes = true; const de = b.getBoundingClientRect(); ir("cartoes"); cresce(de); }
  else if (d.pega) { if (d.pega === FX.cartao) return cadastra("cartao", d.pega); FX.cartao = d.pega; FX.fatura = ""; pilha(d.pega); fatura(); }
  else if (d.fat || d.hist) { FX.fatura = d.fat || d.hist; fatura(); } else if (d.apaga) apaga(d.apaga); else if (d.segue) { FX.conta = FX.conta === d.segue ? "" : d.segue; telaContas(); $(`[data-segue="${d.segue}"]`)?.focus({ preventScroll: true }); } else if (d.conta) { FX.conta = FX.conta === d.conta ? "" : d.conta; telaContas(); $(`[data-conta="${d.conta}"]`)?.focus({ preventScroll: true }); }
  else if ("pagaf" in d) { const f = C.invoice(X, cartao(FX.cartao), FX.fatura); if (temConta(f.card)) guarda(`Fatura ${f.card.name} paga`, () => S.tx.push(pagamento(f))); }
  else if (d.volta) { const o = cartao(d.volta) || acc(d.volta); guarda(`${o.name} de volta`, () => { o.archived = false; }); }
  else if ("todas" in d) { todas = !todas; lista(); $("[data-todas]")?.focus({ preventScroll: true }); } });
addEventListener("resize", () => { linha(); pilula(); costura(); if (tela === "gastos") encaixa(true); });
(document.fonts?.load ? Promise.race([document.fonts.load("600 40px Geist"), new Promise((r) => setTimeout(r, 900))]) : Promise.resolve()).then(() => document.readyState === "loading" && new Promise((r) => document.addEventListener("DOMContentLoaded", r))).then(() => { tudo(); ir(location.hash.slice(1), true); linha(); costura(); abertura(); Investir.taxa(); setTimeout(() => { window.LOGOS = Bancos.lista.map((b) => { const i = new Image(); i.src = b.logo; return i; }); }, 1500); if (TRAVA) avisa("Não consegui abrir os dados gravados. Não vou mexer neles; isto é um exemplo."); });
// O painel Personalizar usa isto para mudar a tela que já está aberta, sem montar tudo de novo.
let refaz;
window.Telas = { avisa, vira, vai: (t) => { if (tela !== t) ir(t); }, pinta(g) {
  const v = cores(), m = $("#mes"); m.style.backgroundColor = v; const t = $(".tinta", m); if (t) { t.getAnimations().forEach((q) => q.cancel()); t.style.cssText = ""; } pintado = v; // sem isto a cor velha ficava presa por cima
  if (g) { GG.L.forEach((x) => { if (g === "todos" || x.id === g) x.cor = Tema.grupo(x.id); }); if (tela === "gastos") encaixa(true); }
  Investir.pinte(); clearTimeout(refaz); refaz = setTimeout(() => { document.body.classList.add("quieta"); gastos(); lista(); envelhece(); }, 420);
} };
// O que a tela Investimentos (investir.js) usa daqui.
Investe.exemplo(); fotoI = Investe.foto();
window.App = { $, $$, h, ic, IC, rs, num, pct, curto, rola, kk, avisa, guarda, depois, fecha, calmo, vivas, acc, id0, HOJE, MOLA, get S() { return S; }, get oculto() { return oculto; }, get REAL() { return REAL; }, velha(t) { VELHA[t] = true; document.body.classList.add("quieta"); abreTela(tela); } };
})();
