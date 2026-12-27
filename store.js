// Onde os dados ficam. Trocar este arquivo muda o lugar sem mexer nas telas.
(function () {
  "use strict";
  const KEY = "controle-financeiro.v1";
  const CATS = [
    ["moradia", "Moradia", "out", "home"], ["mercado", "Mercado", "out", "cart"], ["comer-fora", "Comer fora", "out", "food"], ["transporte", "Transporte", "out", "car"],
    ["contas-casa", "Contas de casa", "out", "bolt"], ["saude", "Saúde", "out", "heart"], ["lazer", "Lazer", "out", "ticket"], ["compras", "Compras", "out", "bag"],
    ["assinaturas", "Assinaturas", "out", "play"], ["educacao", "Educação", "out", "book"], ["trabalho", "Trabalho e equipamento", "out", "tool"], ["impostos", "Impostos e tarifas", "out", "doc"], ["outros", "Outros gastos", "out", "dots"],
    ["salario", "Salário", "in", "wallet"], ["servicos", "Serviços prestados", "in", "tool"], ["rendimentos", "Rendimentos", "in", "chart"], ["outras-entradas", "Outras entradas", "in", "dots"],
  ];
  const blank = () => ({ v: 1, accounts: [], cards: [], tx: [], rules: [], categories: CATS.map(([id, name, kind, icon]) => ({ id, name, kind, icon, budget: 0 })), prefs: { mode: "compra", lastBackup: null, hide: false } });

  const str = (x, n = 200) => (typeof x === "string" ? x.slice(0, n) : "");
  const int = (x) => (Number.isSafeInteger(x) ? x : null);
  const okId = (x) => typeof x === "string" && /^[\w-]{1,80}$/.test(x);
  const color = (x) => (/^#[0-9a-f]{6}$/i.test(x) ? x : "#00463c");
  const day = (x) => (Number.isInteger(x) && x >= 1 && x <= 31 ? x : null);
  const ym = (x) => /^\d{4}-(0[1-9]|1[0-2])$/.test(x);
  // Confere um arquivo de backup inteiro. Se algo não bate, recusa em vez de importar pela metade.
  function validate(o) {
    const C = window.Core, bad = (m) => { throw new Error(m); };
    if (!o || o.v !== 1 || !["accounts", "cards", "tx", "rules", "categories"].every((k) => Array.isArray(o[k]))) bad("Este arquivo não é um backup do Controle financeiro.");
    const uniq = (list, what) => { const s = new Set(); for (const x of list) { if (!x || !okId(x.id) || s.has(x.id)) bad(`O backup tem ${what} com identificação inválida.`); s.add(x.id); } return s; };
    const A = uniq(o.accounts, "conta"), K = uniq(o.cards, "cartão"), G = uniq(o.categories, "categoria"), R = uniq(o.rules, "repetição"); uniq(o.tx, "lançamento");
    const out = blank();
    out.accounts = o.accounts.map((a) => (int(a.opening) === null || !C.validDate(a.since) ? bad("O backup tem uma conta sem saldo ou data válida.") : { id: a.id, name: str(a.name), bank: str(a.bank), kind: str(a.kind), color: color(a.color), opening: a.opening, since: a.since, inTotal: a.inTotal !== false, archived: !!a.archived }));
    out.cards = o.cards.map((c) => (!day(c.closeDay) || !day(c.dueDay) ? bad("O backup tem um cartão sem dia de fechamento ou vencimento.") : { id: c.id, name: str(c.name), last4: /^\d{0,4}$/.test(c.last4 || "") ? c.last4 || "" : "", limit: Math.max(0, int(c.limit) || 0), closeDay: c.closeDay, dueDay: c.dueDay, accountId: A.has(c.accountId) ? c.accountId : null, color: color(c.color), archived: !!c.archived }));
    out.categories = o.categories.map((c) => ({ id: c.id, name: str(c.name, 60), kind: c.kind === "in" ? "in" : "out", icon: str(c.icon, 20), budget: Math.max(0, int(c.budget) || 0) }));
    const base = (t) => {
      if (!["in", "out", "transfer", "pay", "adjust"].includes(t.type) || int(t.amount) === null || (t.type !== "adjust" && t.amount <= 0)) bad("O backup tem um lançamento com valor ou tipo inválido.");
      const r = { id: t.id, type: t.type, desc: str(t.desc), amount: t.amount, categoryId: G.has(t.categoryId) ? t.categoryId : null, notes: str(t.notes, 1000) };
      if (t.cardId) { if (!K.has(t.cardId)) bad("O backup tem um lançamento de um cartão que não existe."); r.cardId = t.cardId; }
      if (t.accountId) { if (!A.has(t.accountId)) bad("O backup tem um lançamento de uma conta que não existe."); r.accountId = t.accountId; }
      if (t.type === "transfer") { if (!A.has(t.toId) || !r.accountId) bad("O backup tem uma transferência incompleta."); r.toId = t.toId; }
      if (!r.cardId && !r.accountId) bad("O backup tem um lançamento sem conta nem cartão.");
      if (t.type === "pay" && !(r.cardId && r.accountId)) bad("O backup tem um pagamento de fatura incompleto.");
      return r;
    };
    out.tx = o.tx.map((t) => {
      const r = base(t);
      if (!C.validDate(t.date)) bad("O backup tem um lançamento com data inválida.");
      r.date = t.date;
      if (r.cardId) { if (!ym(t.invoice)) bad("O backup tem uma compra sem fatura."); r.invoice = t.invoice; r.invManual = !!t.invManual; }
      else { r.paid = !!t.paid; if (C.validDate(t.paidOn)) r.paidOn = t.paidOn; if (r.toId && C.validDate(t.paidTo)) r.paidTo = t.paidTo; }
      if (okId(t.series) && int(t.n) && int(t.of)) { r.series = t.series; r.n = t.n; r.of = t.of; if (C.validDate(t.boughtOn)) r.boughtOn = t.boughtOn; }
      if (okId(t.ruleId)) r.ruleId = t.ruleId;
      if (t.ext) r.ext = str(String(t.ext)); if (t.extTo) r.extTo = str(String(t.extTo));
      return r;
    });
    out.rules = o.rules.map((x) => { const r = base(x); if (!day(x.day) || !C.validDate(x.start)) bad("O backup tem uma repetição com data inválida."); r.day = x.day; r.start = x.start; if (C.validDate(x.end)) r.end = x.end; if (okId(x.root)) r.root = x.root; r.skip = (Array.isArray(x.skip) ? x.skip : []).filter(ym); return r; });
    const p = o.prefs || {};
    out.prefs = { mode: p.mode === "fatura" ? "fatura" : "compra", lastBackup: C.validDate(p.lastBackup) ? p.lastBackup : null, hide: !!p.hide };
    return out;
  }

  window.Store = {
    KEY, blank, validate,
    load() {
      const raw = localStorage.getItem(KEY);
      return raw ? validate(JSON.parse(raw)) : blank();
    },
    raw: () => localStorage.getItem(KEY),
    save(state) { localStorage.setItem(KEY, JSON.stringify(state)); },
    clear() { localStorage.removeItem(KEY); },
    demo,
  };

  // Dados fictícios. Nunca são gravados.
  function demo(now) {
    const C = window.Core, s = blank(), m0 = C.monthOf(now), M = (n) => C.addMonths(m0, n), since = M(-6) + "-01";
    let n = 0; const id = () => "ex" + ++n;
    s.accounts = [
      { id: "ex-a", name: "Conta principal", bank: "Itaú", kind: "corrente", color: "#ec7000", opening: 142000, since, inTotal: true },
      { id: "ex-b", name: "Conta do dia a dia", bank: "Nubank", kind: "corrente", color: "#820ad1", opening: 61000, since, inTotal: true },
      { id: "ex-c", name: "Reserva", bank: "Banco Inter", kind: "poupanca", color: "#e86a00", opening: 600000, since, inTotal: false },
    ];
    const c1 = { id: "ex-k1", name: "Nubank", last4: "4471", limit: 900000, closeDay: 3, dueDay: 10, accountId: "ex-b", color: "#6d1aa8" };
    const c2 = { id: "ex-k2", name: "Itaú Visa", last4: "0382", limit: 1200000, closeDay: 25, dueDay: 5, accountId: "ex-a", color: "#0f3b6b" };
    s.cards = [c1, c2];
    const rule = (type, desc, amount, day, categoryId, where) => s.rules.push({ id: id(), type, desc, amount, day, categoryId, notes: "", start: C.dayIn(M(-6), day), skip: [], ...where });
    rule("in", "Salário", 510000, 5, "salario", { accountId: "ex-a" });
    rule("out", "Aluguel", 210000, 8, "moradia", { accountId: "ex-a" });
    rule("out", "Energia", 18640, 15, "contas-casa", { accountId: "ex-a" });
    rule("out", "Internet", 11990, 28, "contas-casa", { accountId: "ex-a" });
    rule("transfer", "Para o dia a dia", 95000, 6, null, { accountId: "ex-a", toId: "ex-b" });
    rule("transfer", "Para a reserva", 50000, 7, null, { accountId: "ex-a", toId: "ex-c" });
    rule("out", "Streaming de vídeo", 5590, 12, "assinaturas", { cardId: "ex-k1" });
    rule("out", "Programa de edição", 12400, 18, "assinaturas", { cardId: "ex-k2" });
    for (const t of C.occurrences(s, now)) if (!t.cardId && C.daysBetween(t.date, now) > 1) { const { virtual, ...r } = t; s.tx.push({ ...r, paid: true, paidOn: t.date }); }
    const shop = [["Mercado do bairro", "mercado", 24380], ["Padaria", "comer-fora", 3270], ["Posto", "transporte", 18000], ["Farmácia", "saude", 7845], ["Restaurante", "comer-fora", 11260], ["Cinema", "lazer", 6400], ["Corrida de aplicativo", "transporte", 2790], ["Mercado do bairro", "mercado", 31215], ["Loja de roupas", "compras", 18990]];
    for (let m = -6; m <= 0; m++) shop.forEach(([d, c, v], i) => {
      const date = C.dayIn(M(m), 2 + i * 3), k = i % 4 === 3 ? c2 : c1;
      if (date > now) return;
      const amount = Math.round(v * (0.82 + ((i * 7 + (m + 6) * 5) % 9) / 22));
      if (i % 5 === 1) s.tx.push({ id: id(), type: "out", desc: d, amount, date, categoryId: c, accountId: "ex-b", paid: true, paidOn: date, notes: "" });
      else s.tx.push(...C.buildInstallments(k, { amount, date, desc: d, categoryId: c }, id));
    });
    s.tx.push(...C.buildInstallments(c2, { amount: 389900, count: 10, date: C.dayIn(M(-3), 14), desc: "Notebook", categoryId: "trabalho" }, id));
    s.tx.push(...C.buildInstallments(c1, { amount: 96000, count: 4, date: C.dayIn(M(-1), 20), desc: "Passagem aérea", categoryId: "lazer" }, id));
    [[-5, 180000], [-3, 240000], [-1, 150000]].forEach(([m, v]) => s.tx.push({ id: id(), type: "in", desc: "Projeto avulso", amount: v, date: C.dayIn(M(m), 19), categoryId: "servicos", accountId: "ex-b", paid: true, paidOn: C.dayIn(M(m), 19), notes: "" }));
    const x = C.build(s, now);
    for (const c of s.cards) for (const k of C.invoiceKeys(x, c)) { const f = C.invoice(x, c, k); if (f.due <= now && f.open > 0) s.tx.push({ id: id(), type: "pay", desc: "Pagamento de fatura", amount: f.open, date: f.due, cardId: c.id, accountId: c.accountId, invoice: k, notes: "" }); }
    for (const [k, v] of [["mercado", 60000], ["comer-fora", 20000], ["transporte", 25000], ["lazer", 25000], ["contas-casa", 35000], ["assinaturas", 20000]]) s.categories.find((c) => c.id === k).budget = v;
    return s;
  }
})();
