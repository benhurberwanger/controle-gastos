// Os grupos de gasto e a separação automática pelo nome. Categoria que não está em nenhum grupo cai em Outros.
(function () {
"use strict";
const lista = [
  { id: "g-fixos", nome: "Gastos fixos", cats: ["moradia", "contas-casa", "assinaturas"] },
  { id: "g-comida", nome: "Alimentação", cats: ["mercado", "comer-fora"] },
  { id: "g-transporte", nome: "Transporte", cats: ["transporte"] },
  { id: "g-lazer", nome: "Lazer", cats: ["lazer"] },
  { id: "g-saude", nome: "Saúde", cats: ["saude"] },
  { id: "g-compras", nome: "Compras", cats: ["compras"] },
  { id: "g-outros", nome: "Outros", cats: ["educacao", "trabalho", "impostos", "outros"] },
];
const de = (cat) => lista.find((g) => g.cats.includes(cat)) || lista.at(-1);
// Palavras que entregam a categoria. "*" aceita qualquer final. Ganha a expressão mais comprida: "mercado livre" vence "mercado".
const PALAVRAS = {
  mercado: "mercado,supermercado,mercadinho,hortifruti,acougue,feira,sacolao,atacad*,carrefour,assai,zaffari,pao de acucar,quitanda,compras do mes",
  "comer-fora": "padaria,restaurante,lanch*,ifood,uber eats,pizza*,hamburg*,burger*,mcdonald*,sushi,cafe,cafeteria,almoco,jantar,janta,sorvet*,acai,churrasc*,bar,boteco,rappi,delivery,marmita*,doceria,confeitaria,starbucks,subway,pastel*",
  transporte: "uber,99,99pop,taxi,posto,gasolina,etanol,diesel,combustivel,onibus,metro,trem,estacionamento,pedagio,oficina,mecanico,pneu*,ipva,corrida de aplicativo,sem parar,blablacar,bilhete unico,troca de oleo,lavagem do carro,seguro do carro",
  moradia: "aluguel,condominio,iptu,financiamento da casa,financiamento do apartamento,prestacao da casa,imobiliaria",
  "contas-casa": "luz,energia,agua,internet,gas,telefone,celular,plano do celular,recarga,vivo,claro,tim,enel,cemig,copel,sabesp,sanepar,corsan,wifi,wi-fi,diarista,faxina",
  saude: "farmacia,remedio*,drogaria,droga raia,drogasil,medico,medica,consulta,dentista,exame*,hospital,plano de saude,unimed,academia,smart fit,psicolog*,terapia,fisioterapia,vacina*,oculos",
  lazer: "cinema,show,festa*,viagem,viagens,hotel,pousada,airbnb,passagem,passagem aerea,teatro,parque,jogo*,steam,playstation,xbox,balada,ingresso*,praia,clube,passeio,futebol,cerveja*",
  assinaturas: "netflix,spotify,youtube premium,prime video,amazon prime,disney,hbo max,icloud,streaming,assinatura*,globoplay,chatgpt,claude,adobe,capcut,canva,deezer,google one",
  compras: "mercado livre,shopee,amazon,shein,aliexpress,magalu,magazine luiza,casas bahia,roupa*,tenis,sapato*,camiseta*,calca*,loja,presente*,zara,renner,riachuelo,shopping,perfume,movel,moveis",
  educacao: "curso*,escola,faculdade,livro*,livraria,mensalidade,material escolar,aula*,udemy,alura,hotmart,colegio,creche",
  trabalho: "equipamento*,notebook,computador,microfone,camera,lente*,software,ferramenta*,programa de edicao,cartao de memoria,hd externo,ssd",
  impostos: "imposto*,tarifa*,taxa*,guia do mei,das mei,mei,darf,juros,anuidade,iof,multa*",
};
const limpa = (s) => " " + String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim() + " ";
const REGRAS = Object.entries(PALAVRAS).flatMap(([cat, t]) => t.split(",").map((p) => ({ cat, fim: p.endsWith("*"), p: limpa(p.replace("*", "")).trimEnd() }))).sort((a, b) => b.p.length - a.p.length);
// Primeiro o que a pessoa já escolheu para o mesmo nome; depois as palavras. Sem pista, devolve "".
function adivinha(nome, historia = []) {
  const n = limpa(nome); if (n.trim().length < 2) return "";
  for (let i = historia.length - 1; i >= 0; i--) { const t = historia[i]; if (t.type === "out" && t.categoryId && limpa(t.desc) === n) return t.categoryId; }
  return REGRAS.find((r) => n.includes(r.fim ? r.p : r.p + " "))?.cat || "";
}
// Divide um retângulo em blocos com área proporcional a cada valor, o mais perto possível de quadrados.
function mapa(pesos, W, H) {
  const soma = pesos.reduce((s, v) => s + v, 0), A = pesos.map((v) => (v / soma) * W * H), out = []; let x = 0, y = 0, w = W, h = H, i = 0;
  const pior = (l, s, lado) => Math.max(...l.map((a) => Math.max((lado * lado * a) / (s * s), (s * s) / (lado * lado * a))));
  while (i < A.length) {
    const lado = Math.min(w, h), l = [A[i]]; let s = A[i], j = i + 1;
    while (j < A.length && pior([...l, A[j]], s + A[j], lado) <= pior(l, s, lado)) { l.push(A[j]); s += A[j++]; }
    const g = s / lado; let p = 0;
    for (const a of l) { const c = a / g; out.push(w >= h ? { x, y: y + p, w: g, h: c } : { x: x + p, y, w: c, h: g }); p += c; }
    if (w >= h) { x += g; w -= g; } else { y += g; h -= g; } i = j;
  }
  return out;
}
// Reparte um tamanho entre partes, sem deixar nenhuma abaixo do mínimo.
function reparte(v, total, min) {
  const preso = new Set(); for (;;) {
    const livre = total - preso.size * min, s = v.reduce((a, x, i) => a + (preso.has(i) ? 0 : x), 0), novos = v.map((x, i) => i).filter((i) => !preso.has(i) && (v[i] / (s || 1)) * livre < min);
    if (!novos.length || preso.size + novos.length >= v.length) return v.map((x, i) => (novos.length ? total / v.length : preso.has(i) ? min : (x / s) * livre)); novos.forEach((i) => preso.add(i));
  }
}
// Os blocos têm a área do valor. Quando algum ficaria pequeno demais para o texto, vira fileiras com um mínimo para cada um.
const LARGO = 106, ALTO = 72;
function cabe(partes, W, H) {
  const serve = (R) => R.every((r) => r.w >= LARGO && r.h >= ALTO);
  for (const min of [0.06, 0.08, 0.1]) for (const vira of [false, true]) { const P = partes.map((v) => Math.max(v, min)), R = vira ? mapa(P, H, W).map((r) => ({ x: r.y, y: r.x, w: r.h, h: r.w })) : mapa(P, W, H); if (serve(R)) return R; }
  const P = partes.map((v) => Math.max(v, 0.001)), max = Math.max(1, Math.floor(W / LARGO)); let melhor, nota = Infinity;
  (function monta(i, filas) {
    if (i === P.length) {
      const hs = reparte(filas.map((f) => f.reduce((a, k) => a + P[k], 0)), H, Math.min(ALTO, H / filas.length)), R = []; let y = 0, n = 0;
      filas.forEach((f, j) => { let x = 0; reparte(f.map((k) => P[k]), W, Math.min(LARGO, W / f.length)).forEach((w, q) => { R[f[q]] = { x, y, w, h: hs[j] }; x += w; n += Math.abs(Math.log((w * hs[j]) / (W * H) / P[f[q]])) * 0.35 + Math.abs(Math.log(w / hs[j] / 1.2)); }); y += hs[j]; });
      if (hs.some((h) => h < ALTO - 0.01)) n += 100; if (n < nota) { nota = n; melhor = R; } return;
    }
    for (let q = 1; q <= max && i + q <= P.length; q++) monta(i + q, [...filas, Array.from({ length: q }, (_, k) => i + k)]);
  })(0, []);
  return melhor;
}
window.Grupos = { lista, cabe, de, adivinha, mapa, limpa };
})();
