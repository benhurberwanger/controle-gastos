// Regras de cálculo. Sem tela, sem armazenamento: recebe dados, devolve números.
// Todo valor é inteiro em centavos. Toda data é texto "AAAA-MM-DD". Todo mês é "AAAA-MM".
(function (root) {
  "use strict";
  const pad = (n) => String(n).padStart(2, "0");
  const lastDay = (y, m) => new Date(y, m, 0).getDate(); // m de 1 a 12
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => iso(new Date());
  const monthOf = (date) => date.slice(0, 7);
  const parts = (ym) => ym.split("-").map(Number);
  const addMonths = (ym, n) => {
    const [y, m] = parts(ym);
    const t = y * 12 + (m - 1) + n;
    return `${Math.floor(t / 12)}-${pad((t % 12) + 1)}`;
  };
  const diffMonths = (a, b) => {
    const [ya, ma] = parts(a), [yb, mb] = parts(b);
    return yb * 12 + mb - (ya * 12 + ma);
  };
  // Dia dentro do mês; dia 31 em mês curto vira o último dia.
  const dayIn = (ym, day) => {
    const [y, m] = parts(ym);
    return `${ym}-${pad(Math.min(day, lastDay(y, m)))}`;
  };
  const addMonthsToDate = (date, n) => dayIn(addMonths(monthOf(date), n), Number(date.slice(8)));
  const addDays = (date, n) => {
    const [y, m, d] = date.split("-").map(Number);
    return iso(new Date(y, m - 1, d + n));
  };
  const daysBetween = (a, b) => {
    const u = (s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
    return Math.round((u(b) - u(a)) / 864e5);
  };
  const validDate = (s) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || "")) return false;
    const [y, m, d] = s.split("-").map(Number);
    return y >= 1970 && y <= 2200 && m >= 1 && m <= 12 && d >= 1 && d <= lastDay(y, m);
  };

  // ---------- dinheiro ----------
  // Aceita "1.234,56", "1234,56", "1234.56", "R$ 1.234", "-50". Devolve centavos ou null.
  function parseMoney(text) {
    if (typeof text === "number") return Number.isFinite(text) ? Math.round(text * 100) : null;
    let s = String(text ?? "").replace(/R\$|\s|\u00a0/g, "").replace(/\u2212/g, "-");
    let neg = false;
    if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
    if (/^[+-]/.test(s)) { neg = neg !== (s[0] === "-"); s = s.slice(1); }
    if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return null;
    const c = s.lastIndexOf(","), p = s.lastIndexOf(".");
    let dec = -1;
    if (c >= 0 && p >= 0) dec = Math.max(c, p);
    else if (c >= 0) dec = s.indexOf(",") === c ? c : -1;
    else if (p >= 0) dec = s.indexOf(".") === p && s.length - p - 1 !== 3 ? p : -1; // "1.234" é milhar
    const int = (dec >= 0 ? s.slice(0, dec) : s).replace(/[.,]/g, "") || "0";
    const frac = dec >= 0 ? s.slice(dec + 1) : "";
    if (/[.,]/.test(frac)) return null;
    const cents = Math.round(Number(`${int}.${frac || 0}`) * 100);
    return Number.isSafeInteger(cents) ? (neg ? -cents : cents) : null;
  }
  // Divide sem perder centavo: os centavos que sobram vão para as primeiras parcelas.
  function splitAmount(total, n) {
    const base = Math.floor(total / n), rest = total - base * n;
    return Array.from({ length: n }, (_, i) => base + (i < rest ? 1 : 0));
  }

  // ---------- fatura ----------
  // A fatura leva o nome do mês em que vence.
  // Compra no dia do fechamento ou depois cai na fatura seguinte.
  function invoiceFor(card, date) {
    const m = monthOf(date);
    const closing = date >= dayIn(m, card.closeDay) ? addMonths(m, 1) : m;
    return card.dueDay > card.closeDay ? closing : addMonths(closing, 1);
  }
  function invoiceDates(card, key) {
    const closeMonth = card.dueDay > card.closeDay ? key : addMonths(key, -1);
    return { close: dayIn(closeMonth, card.closeDay), due: dayIn(key, card.dueDay) };
  }

  // Gera as parcelas de uma compra no cartão, uma por fatura.
  function buildInstallments(card, p, makeId) {
    const n = Math.max(1, p.count || 1), first = Math.max(1, p.from || 1);
    const values = splitAmount(p.amount, n), base = p.invoice || invoiceFor(card, p.date);
    const series = n > 1 ? makeId() : null, out = [];
    for (let i = first; i <= n; i++) {
      out.push({
        id: makeId(), type: p.type || "out", desc: p.desc, amount: values[i - 1], cardId: card.id,
        date: addMonthsToDate(p.date, i - 1), categoryId: p.categoryId || null, notes: p.notes || "",
        invoice: addMonths(base, i - 1), invManual: !!p.invoice,
        ...(n > 1 ? { series, n: i, of: n, boughtOn: p.date } : {}),
      });
    }
    return out;
  }

  // Refaz as faturas quando os dias do cartão mudam. Fatura que já teve pagamento não perde nem ganha compra,
  // e as parcelas que sobram seguem mês a mês a partir da última que ficou no lugar.
  function reflowInvoices(txs, card, settled) {
    const mine = txs.filter((t) => t.cardId === card.id && t.type !== "pay"), fixed = (t) => t.invManual || settled.has(t.invoice);
    const free = (k) => { while (settled.has(k)) k = addMonths(k, 1); return k; };
    const series = new Map();
    for (const t of mine) {
      if (t.series) { if (!series.has(t.series)) series.set(t.series, []); series.get(t.series).push(t); }
      else if (!fixed(t)) t.invoice = free(invoiceFor(card, t.date));
    }
    for (const list of series.values()) {
      let prev = null;
      for (const t of list.sort((a, b) => a.n - b.n)) {
        if (!fixed(t)) t.invoice = free(prev ? addMonths(prev.invoice, t.n - prev.n) : addMonths(invoiceFor(card, t.boughtOn || t.date), t.n - 1));
        prev = t;
      }
    }
  }

  // ---------- repetição mensal ----------
  // As ocorrências são calculadas, não gravadas. Quando a pessoa mexe em uma, ela vira
  // lançamento de verdade com o mesmo id, e a calculada deixa de aparecer.
  function occurrences(state, until) {
    const real = new Set(state.tx.map((t) => t.id));
    const out = [];
    for (const r of state.rules) {
      const skip = new Set(r.skip || []);
      const end = r.end && r.end < until ? r.end : until;
      for (let i = 0; ; i++) {
        const m = addMonths(monthOf(r.start), i);
        if (m > monthOf(end) || i > 600) break;
        const date = dayIn(m, r.day), id = `${r.id}_${m}`;
        if (date < r.start || date > end || skip.has(m) || real.has(id)) continue;
        const t = { id, ruleId: r.id, virtual: true, type: r.type, desc: r.desc, amount: r.amount, date, categoryId: r.categoryId || null, notes: r.notes || "" };
        if (r.cardId) {
          const card = state.cards.find((c) => c.id === r.cardId);
          if (!card) continue;
          t.cardId = r.cardId; t.invoice = invoiceFor(card, date);
        } else { t.accountId = r.accountId; if (r.toId) t.toId = r.toId; t.paid = false; }
        out.push(t);
      }
    }
    return out;
  }

  // Junta tudo que a tela precisa para somar. `now` é a data de hoje.
  function build(state, now, months = 13) {
    const horizon = dayIn(addMonths(monthOf(now), months), 31);
    const all = state.tx.concat(occurrences(state, horizon));
    all.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : 1));
    return { state, now, all, byInvoice: groupInvoices(all) };
  }
  function groupInvoices(all) {
    const map = new Map();
    for (const t of all) if (t.cardId && t.invoice) {
      const k = `${t.cardId}|${t.invoice}`;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(t);
    }
    return map;
  }

  // Compra repetida que ainda não chegou no dia não entra no total da fatura.
  const counts = (t, now) => !(t.virtual && t.date > now);

  function invoice(ctx, card, key) {
    const items = ctx.byInvoice.get(`${card.id}|${key}`) || [];
    let total = 0, paid = 0, expected = 0;
    for (const t of items) {
      const v = t.type === "in" ? -t.amount : t.amount;
      if (t.type === "pay") paid += t.amount;
      else if (counts(t, ctx.now)) total += v;
      else expected += v;
    }
    const d = invoiceDates(card, key), open = total - paid;
    const closed = ctx.now >= d.close;
    const prevClose = invoiceDates(card, addMonths(key, -1)).close;
    let status;
    if (closed && open <= 0) status = total > 0 || paid > 0 ? "paga" : "vazia";
    else if (closed) status = ctx.now > d.due ? "vencida" : "fechada";
    else status = ctx.now >= prevClose ? "aberta" : "futura";
    return { card, key, items, total, paid, expected, open, status, close: d.close, due: d.due };
  }
  function openInvoiceKey(card, now) { return invoiceFor(card, now); }
  function invoiceKeys(ctx, card) {
    const keys = [];
    for (const k of ctx.byInvoice.keys()) if (k.startsWith(card.id + "|")) keys.push(k.slice(card.id.length + 1));
    return keys.sort();
  }
  // Limite tomado: tudo que foi comprado, parcelas futuras incluídas, menos o que foi pago.
  function cardUsed(ctx, card) {
    let v = 0;
    for (const t of ctx.all) if (t.cardId === card.id && counts(t, ctx.now)) v += t.type === "out" ? t.amount : -t.amount;
    return v;
  }

  // ---------- contas ----------
  // Quanto um lançamento muda uma conta (com sinal). Compra no cartão não muda conta nenhuma.
  function effect(t, accountId) {
    if (t.type === "transfer") return (t.toId === accountId ? t.amount : 0) - (t.accountId === accountId ? t.amount : 0);
    if (t.accountId !== accountId) return 0;
    if (t.type === "in" || t.type === "adjust") return t.amount; // o ajuste já vem com sinal
    if (t.type === "out" && !t.cardId) return -t.amount;
    if (t.type === "pay") return -t.amount;
    return 0;
  }
  const settledOn = (t) => (t.type === "pay" || t.type === "adjust" ? t.date : t.paid ? t.paidOn || t.date : null);
  // Entre bancos, o dinheiro pode sair num dia e entrar no outro.
  const settledFor = (t, accId) => (t.type === "transfer" && t.toId === accId && t.paid && t.paidTo) || settledOn(t);
  function balanceAt(ctx, acc, date) {
    if (date < acc.since) return 0;
    let v = acc.opening;
    for (const t of ctx.all) {
      const on = settledFor(t, acc.id);
      if (on && on >= acc.since && on <= date) v += effect(t, acc.id);
    }
    return v;
  }

  // ---------- resumo do mês ----------
  // Transferência, pagamento de fatura e ajuste não são gasto nem ganho.
  function spendMonth(t, mode) { return t.cardId && mode === "fatura" ? t.invoice : monthOf(t.date); }
  function signedSpend(t) { // gasto positivo; estorno no cartão abate
    if (t.type === "out") return t.amount;
    if (t.type === "in" && t.cardId) return -t.amount;
    return 0;
  }
  function monthTotals(ctx, ym, mode) {
    const r = { income: 0, spend: 0, incomeDone: 0, spendDone: 0, byCat: new Map() };
    for (const t of ctx.all) {
      if (spendMonth(t, mode) !== ym) continue;
      const done = t.cardId ? counts(t, ctx.now) : !!t.paid;
      if (t.type === "in" && !t.cardId) { r.income += t.amount; if (done) r.incomeDone += t.amount; continue; }
      const s = signedSpend(t);
      if (!s) continue;
      r.spend += s; if (done) r.spendDone += s;
      const k = t.categoryId || "";
      r.byCat.set(k, (r.byCat.get(k) || 0) + s);
    }
    return r;
  }

  // O que ainda vai entrar ou sair das contas até uma data, com faturas e atrasados.
  function upcoming(ctx, until) {
    const { state, now } = ctx, list = [];
    const live = new Set(state.accounts.filter((a) => !a.archived).map((a) => a.id));
    for (const t of ctx.all) {
      if (t.cardId || t.paid || t.date > until || t.type === "pay" || t.type === "adjust") continue;
      if (t.type === "transfer") {
        const delta = (live.has(t.toId) ? t.amount : 0) - (live.has(t.accountId) ? t.amount : 0);
        list.push({ kind: "tx", tx: t, date: t.date, delta, late: t.date < now });
      } else if (live.has(t.accountId)) list.push({ kind: "tx", tx: t, date: t.date, delta: t.type === "in" ? t.amount : -t.amount, late: t.date < now });
    }
    for (const card of state.cards) {
      for (const key of invoiceKeys(ctx, card)) {
        const inv = invoice(ctx, card, key);
        const open = inv.open + inv.expected;
        if (open > 0 && inv.due <= until) list.push({ kind: "invoice", inv, date: inv.due, delta: -open, late: inv.due < now });
      }
    }
    return list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  }

  // Saldo dia a dia: o que já aconteceu até hoje e a previsão daí em diante.
  // Conta atrasada entra na previsão no dia de hoje.
  function monthLine(ctx, ym) {
    const { state, now } = ctx, [y, m] = parts(ym), n = lastDay(y, m);
    const accs = state.accounts.filter((a) => !a.archived && a.inTotal !== false);
    const end = dayIn(ym, 31), pts = [];
    const ids = new Set(accs.map((a) => a.id));
    const next = now <= end ? upcoming(ctx, end).map((e) => {
      if (e.kind === "invoice") return e;
      const t = e.tx;
      const d = t.type === "transfer" ? (ids.has(t.toId) ? t.amount : 0) - (ids.has(t.accountId) ? t.amount : 0) : ids.has(t.accountId) ? e.delta : 0;
      return { ...e, delta: d };
    }) : [];
    const nowBal = accs.reduce((s, a) => s + balanceAt(ctx, a, now), 0);
    for (let d = 1; d <= n; d++) {
      const date = `${ym}-${pad(d)}`;
      if (date <= now) pts.push({ date, value: accs.reduce((s, a) => s + balanceAt(ctx, a, date), 0), future: false });
      else pts.push({ date, value: nowBal + next.reduce((s, e) => s + (e.date <= date ? e.delta : 0), 0), future: true });
    }
    return { pts, events: next, nowBal, endBal: nowBal + next.reduce((s, e) => s + e.delta, 0) };
  }

  // ---------- importação ----------
  function parseOFX(text) {
    const rows = [], tag = (b, n) => { const m = b.match(new RegExp(`<${n}>([^<\\r\\n]*)`, "i")); return m ? m[1].trim() : ""; };
    const ent = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&");
    for (const b of text.split(/<STMTTRN>/i).slice(1)) {
      const body = b.split(/<\/STMTTRN>/i)[0], dt = tag(body, "DTPOSTED");
      const date = `${dt.slice(0, 4)}-${dt.slice(4, 6)}-${dt.slice(6, 8)}`, value = parseMoney(tag(body, "TRNAMT"));
      if (!validDate(date) || !value) continue;
      rows.push({ date, value, desc: ent(tag(body, "MEMO") || tag(body, "NAME") || "Sem descrição"), ext: tag(body, "FITID") || null });
    }
    return rows;
  }
  function splitCSV(text) {
    text = text.replace(/^\ufeff/, "");
    const head = text.split(/\r?\n/).slice(0, 12).join("\n");
    const sep = [";", "\t", ","].map((s) => [s, head.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === sep) { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
      else cell += c;
    }
    row.push(cell); rows.push(row);
    return rows.map((r) => r.map((x) => x.trim())).filter((r) => r.some(Boolean));
  }
  function parseDate(s) {
    let m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/), out = null;
    if (m) out = `${m[1]}-${m[2]}-${m[3]}`;
    else if ((m = String(s).match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})\b/))) out = `${m[3].length === 2 ? "20" + m[3] : m[3]}-${pad(m[2])}-${pad(m[1])}`;
    return out && validDate(out) ? out : null;
  }
  const plain = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  function parseCSV(text) {
    const rows = splitCSV(text);
    const has = (h, re) => h.findIndex((x) => re.test(plain(x)));
    for (let i = 0; i < Math.min(rows.length, 25); i++) {
      const h = rows[i], d = has(h, /^(data|date|dt)\b/);
      const v = has(h, /^(valor|amount|quantia|value|montante)\b/), cr = has(h, /^(credito|entrada)/), db = has(h, /^(debito|saida)/);
      const t = has(h, /^(descricao|title|titulo|historico|lancamento|estabelecimento|description|memo|detalhes)/);
      const ext = has(h, /^(identificador|id$|fitid)/);
      if (d < 0 || (v < 0 && cr < 0 && db < 0)) continue;
      const out = [];
      for (const r of rows.slice(i + 1)) {
        const date = parseDate(r[d]);
        let value = v >= 0 ? parseMoney(r[v]) : 0;
        if (v < 0) value = Math.abs(parseMoney(r[cr]) || 0) - Math.abs(parseMoney(r[db]) || 0);
        if (date && value) out.push({ date, value, desc: (t >= 0 && r[t]) || "Sem descrição", ext: ext >= 0 ? r[ext] || null : null });
      }
      // Fatura exportada em CSV costuma trazer a compra como número positivo.
      return { rows: out, positiveIsPurchase: out.filter((r) => r.value > 0).length > out.length / 2 };
    }
    return { rows: [], positiveIsPurchase: false };
  }
  // Diz o que cada linha do extrato é: já lançada, a confirmação de um previsto ou o outro lado de uma transferência.
  // CSV não traz código do banco, então a linha ganha um código próprio para ser reconhecida na segunda vez.
  const extOf = (t, id) => (t.type === "transfer" && t.toId === id ? t.extTo : t.ext) || null;
  const COMMON = /^(pix|ted|doc|tev|tef|transf\w*|enviad\w*|recebid\w*|receb\w*|envio|pag\w*|credito|debito|conta|corrente|banco|agencia|entre|contas|para|pelo|pela|via|com|dos|das|ltda|instituicao|nubank|itau|bradesco|santander|inter|caixa|brasil|sicredi|sicoob|valor)$/;
  const names = (s) => plain(s).split(/[^a-z]+/).filter((w) => w.length > 2 && !COMMON.test(w));
  function matchImport(ctx, id, isCard, rows) {
    const used = new Set(), seen = new Map(), near = (a, b, d) => Math.abs(daysBetween(a, b)) <= d;
    const out = rows.map((r) => { if (r.ext) return { ...r }; const k = `csv:${r.date}|${r.value}|${plain(r.desc).slice(0, 60)}`, n = (seen.get(k) || 0) + 1; seen.set(k, n); return { ...r, ext: `${k}|${n}` }; });
    const pool = ctx.all.filter((t) => (isCard ? t.cardId === id && t.type !== "pay" : t.type !== "adjust" && (t.accountId === id || t.toId === id)));
    const val = (t) => (isCard ? (t.type === "out" ? -t.amount : t.amount) : effect(t, id)), done = (t) => !t.virtual && (isCard || settledOn(t));
    const days = (t) => [t.date, t.boughtOn, settledFor(t, id)].filter(Boolean), csv = (e) => e.startsWith("csv:");
    const take = (key, test) => { for (const r of out) if (!r.same && !r.match && !r.twin) { const t = pool.find((x) => !used.has(x.id) && test(x, r)); if (t) { used.add(t.id); r[key] = t; } } };
    take("same", (t, r) => extOf(t, id) === r.ext && (val(t) === r.value || days(t).includes(r.date)));
    // Dois códigos do mesmo banco diferentes são dois movimentos, mesmo com valor e dia iguais.
    take("same", (t, r) => { const e = extOf(t, id); return done(t) && val(t) === r.value && days(t).includes(r.date) && !(e && csv(e) === csv(r.ext)); });
    take("same", (t, r) => !extOf(t, id) && done(t) && val(t) === r.value && days(t).some((d) => near(d, r.date, 3)));
    if (isCard) return out;
    take("match", (t, r) => !t.paid && ["in", "out", "transfer"].includes(t.type) && !t.cardId && val(t) === r.value && near(t.date, r.date, 5));
    for (const r of out) if (!r.same && !r.match) {
      const t = ctx.all.find((x) => !used.has(x.id) && !x.virtual && !x.cardId && x.paid && x.accountId !== id && x.type === (r.value > 0 ? "out" : "in") && x.amount === Math.abs(r.value) && near(settledOn(x), r.date, 2));
      if (t) { used.add(t.id); r.twin = t; const N = names(t.desc); r.sure = names(r.desc).some((x) => N.includes(x)); } // só marca sozinho se o mesmo nome aparece nos dois lados
    }
    return out;
  }
  const looksLikeInvoicePayment = (desc) => /(pagamento|pagto|pgto|pag)\b.*(fatura|cartao|recebido)|fatura.*(cartao|paga)|pagamento recebido/.test(plain(desc));

  root.Core = {
    today, iso, monthOf, addMonths, diffMonths, dayIn, addMonthsToDate, addDays, daysBetween, validDate, parseMoney, splitAmount,
    invoiceFor, invoiceDates, buildInstallments, reflowInvoices, matchImport, extOf, occurrences, build, counts, invoice, openInvoiceKey, invoiceKeys, cardUsed,
    effect, settledOn, settledFor, balanceAt, spendMonth, signedSpend, monthTotals, upcoming, monthLine, parseOFX, parseCSV, parseDate, plain, looksLikeInvoicePayment,
  };
})(typeof window !== "undefined" ? window : globalThis);
