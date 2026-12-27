// Cor chapada de cada banco, a cor da letra por cima dela e o logotipo oficial (pasta logos, origem em LOGOTIPOS.md).
// O banco de um cartão é reconhecido pela cor gravada; se ela for antiga, pelo nome.
(function () {
"use strict";
// Na mesma ordem da lista.
const LOGOS = "nubank itau inter bradesco bb caixa santander c6 mercadopago picpay pagbank neon btg xp sicredi sicoob banrisul".split(" ");
const L = [
  ["Nubank", "#820ad1", "#ffffff", /\bnu\b|nubank/], ["Itaú", "#ff6200", "#14082e", /\bitau/], ["Banco Inter", "#ff7a00", "#241000", /\binter\b/], ["Bradesco", "#cc092f", "#ffffff", /bradesco/],
  ["Banco do Brasil", "#fbe81c", "#12357f", /banco do brasil|\bbb\b|ourocard/], ["Caixa", "#005ca9", "#ffffff", /\bcaixa\b/], ["Santander", "#e00000", "#ffffff", /santander/], ["C6 Bank", "#242526", "#f4f4f5", /\bc6\b/],
  ["Mercado Pago", "#00b1ea", "#03202c", /mercado ?pago/], ["PicPay", "#21c25e", "#04250f", /pic ?pay/], ["PagBank", "#a5cb3b", "#16240a", /pag ?bank|pagseguro/], ["Neon", "#22b8e6", "#03202c", /\bneon\b/],
  ["BTG Pactual", "#06223d", "#ffffff", /\bbtg\b/], ["XP", "#0e0e10", "#ffffff", /\bxp\b/], ["Sicredi", "#187a25", "#ffffff", /sicredi/], ["Sicoob", "#003a40", "#ffffff", /sicoob/], ["Banrisul", "#1a1d78", "#ffffff", /banrisul/],
].map(([nome, cor, letra, re], i) => ({ nome, cor, letra, re, logo: `logos/${LOGOS[i]}.svg` }));
const limpo = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const luz = (c) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
window.Bancos = {
  lista: L, livres: ["#3b3f8f", "#8c2f5e", "#b4532a", "#2f6f8f", "#5b4b8a", "#54575f"],
  de(cor, ...nomes) {
    const c = String(cor || "").toLowerCase(), s = limpo(nomes.join(" "));
    return L.find((b) => b.cor === c) || L.find((b) => b.re.test(s)) || { nome: "", cor: /^#[0-9a-f]{6}$/.test(c) ? c : "#54575f", letra: luz(c) < 0.18 ? "#ffffff" : "#120e18" };
  },
  // Preto não acende: barra e luz usam um cinza claro no lugar.
  acesa: (b) => (luz(b.cor) < 0.045 ? "#a9adb8" : b.cor),
};
})();
