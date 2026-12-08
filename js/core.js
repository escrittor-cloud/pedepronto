// Funções puras do PDV — sem Firebase, sem DOM. Testáveis com node.
// Espelham a lógica do VaptVupt: frete por km / faixas, repasse, taxa do app, caixa.
export function calcFrete({ modeloFrete = "por_km", taxaBase = 5, valorKm = 1.5, faixas = [], distanciaKm = 0 }) {
  const km = Number(distanciaKm || 0);
  if (modeloFrete === "faixas_km" && Array.isArray(faixas) && faixas.length) {
    const f = faixas.find(x => km <= Number(x.ateKm)) || faixas[faixas.length - 1];
    return Number(f ? f.valor : taxaBase);
  }
  return Number((Number(taxaBase) + km * Number(valorKm)).toFixed(2));
}
export function calcRepasse(taxaEntrega, loja = {}) {
  const v = Number(taxaEntrega || 0);
  if (!loja || !loja.tipoRepasse || loja.tipoRepasse === "integral") return v;
  if (loja.tipoRepasse === "fixo") return Number(loja.valorRepasse || 0);
  if (loja.tipoRepasse === "porcentagem") return Number(((v * (Number(loja.valorRepasse || 100))) / 100).toFixed(2));
  return v;
}
export function calcComissaoApp(valorPedido, taxaEntrega, loja = {}) {
  const tipo = loja.appTipoCobranca || "percent_pedido";
  const pct = Number(loja.appValorCobranca || 0);
  if (tipo === "percent_pedido") return Number(((Number(valorPedido || 0) * pct) / 100).toFixed(2));
  if (tipo === "percent_entrega") return Number(((Number(taxaEntrega || 0) * pct) / 100).toFixed(2));
  if (tipo === "fixo_pedido") return pct;
  return 0;
}
export function calcComissaoGarcom(valorVendas, percentual) {
  return Number(((Number(valorVendas || 0) * Number(percentual || 0)) / 100).toFixed(2));
}
// Caixa: esperado = fundo + vendas em dinheiro + suprimentos - sangrias - despesas
export function calcCaixaEsperado({ fundo = 0, vendasDinheiro = 0, suprimentos = 0, sangrias = 0, despesas = 0 }) {
  return Number((Number(fundo) + Number(vendasDinheiro) + Number(suprimentos) - Number(sangrias) - Number(despesas)).toFixed(2));
}
export function calcFechamento(esperado, contado) {
  const dif = Number((Number(contado || 0) - Number(esperado || 0)).toFixed(2));
  return { esperado: Number(esperado), contado: Number(contado || 0), diferenca: dif, status: dif === 0 ? "exato" : dif > 0 ? "sobra" : "falta" };
}
// Importação de pedido colado (WhatsApp / WhatsDelivery / Anota Aí).
// Procura nome, telefone, endereço e itens que batem com o cardápio.
export function parseOrderText(texto, menu = []) {
  const t = String(texto || "");
  const linhas = t.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const out = { cliente: "", clienteTelefone: "", endereco: "", itens: [], observacao: "" };
  const tel = t.match(/\(?\d{2}\)?\s*\d{4,5}[- ]?\d{4}/);
  if (tel) out.clienteTelefone = tel[0];
  const end = linhas.find(l => /^(end|endereço|endereco|rua|av\.?|avenida)/i.test(l));
  if (end) out.endereco = end.replace(/^(end|endereço|endereco):?\s*/i, "");
  const nomeLinha = linhas.find(l => /^(nome|cliente):/i.test(l));
  if (nomeLinha) out.cliente = nomeLinha.replace(/^(nome|cliente):?\s*/i, "");
  for (const linha of linhas) {
    const m = linha.match(/^(\d+)\s*x\s*(.+)$/i);
    const nomeItem = m ? m[2] : linha;
    const qtd = m ? Number(m[1]) : 1;
    const hit = menu.find(p => nomeItem.toLowerCase().includes(p.nome.toLowerCase().slice(0, 12)) || p.nome.toLowerCase().includes(nomeItem.toLowerCase().slice(0, 12)));
    if (hit && qtd > 0 && qtd <= 20) out.itens.push({ id: hit.id, nome: hit.nome, preco: hit.preco, qtd });
  }
  return out;
}
// Links do VaptVupt — modo por loja (Admin Master / Admin da Loja).
// modoIntegrador: "nova aba" (padrão, como o André pediu primeiro) abre o
// VaptVupt em outra aba; "interno" usa o módulo embutido no PDV (colar o
// texto do pedido + sincronizar iFood), sem sair do PedePronto.
// O entregador é independente do modo: pode ir direto para o VaptVupt
// mesmo com o integrador desligado (despachar → "disponivel").
export const VAPTVUPT_URL = "https://vaptvupt-six.vercel.app/";
export const VAPTVUPT_REPO = "https://github.com/escrittor-cloud/Vapt-vupt";
export const MODOS_INTEGRADOR = { NOVA_ABA: "nova aba", INTERNO: "interno" };
export function modoIntegrador(loja = {}) {
  const m = String(loja.modoIntegrador || "").trim().toLowerCase();
  return m === "interno" ? "interno" : "nova aba";
}
export function descricaoModoIntegrador(loja = {}) {
  return modoIntegrador(loja) === "interno"
    ? "Interno — módulo embutido no PDV (colar pedido + iFood), sem sair do PedePronto"
    : "Nova aba — botão “Abrir VaptVupt” (nova aba, com a loja no link)";
}
export function linkVaptVupt(loja = {}) {
  const id = String(loja.vaptvuptLojaId || "").trim() || loja.id || loja.slug || "";
  return id ? VAPTVUPT_URL + "?loja=" + encodeURIComponent(id) : VAPTVUPT_URL;
}
export function linkVaptVuptEntregador(loja = {}) {
  const id = String(loja.vaptvuptLojaId || "").trim() || loja.id || loja.slug || "";
  return id ? VAPTVUPT_URL + "entregador.html?loja=" + encodeURIComponent(id) : VAPTVUPT_URL + "entregador.html";
}
export function seedStore() {
  return {
    id: "bacondelivery", slug: "bacondelivery", nome: "Bacon Delivery",
    usuarioLogin: "bacondelivery", senhaLogin: "123456", // SENHA DE TESTE — troque no Admin Master antes de loja real (ver README-DEPLOY.md)
    corTema: "#e11d48", logo: "assets/burguer.svg",
    ifoodMerchantId: "", appTipoCobranca: "percent_pedido", appValorCobranca: 0.10,
    appDiaVencimento: 10, appSaldoAcumulado: 0, permiteCadastroMotoboy: true,
    modeloFrete: "por_km", taxaBase: 5, valorKm: 1.5, faixas: [],
    tipoRepasse: "integral", valorRepasse: 7,
    vaptvuptLojaId: "", modoIntegrador: "nova aba", // "nova aba" (padrão) ou "interno" — escolha do Admin Master, por loja
    exigeAprovacaoCaixa: true,
    modulos: { caixa: true, garcom: true, cardapio: true, integrador: true, entregador: true },
    garcons: [{ id: "g1", nome: "Garçom 1", comissaoPct: 10 }],
    mesas: Array.from({ length: 12 }, (_, i) => ({ numero: i + 1, ocupada: false }))
  };
}
export function seedModeloStore() {
  // Loja Modelo — cópia de treino da Bacon Delivery, para ensinar/testar
  // sem tocar na loja real (que será cliente). NÃO duplica o cardápio:
  // o menu é o MENU global compartilhado em js/menu.js (89 itens da Bacon)
  // e cada loja o recebe via cardapioDaLoja(MENU, loja) em js/tema.js —
  // por isso a Loja Modelo já nasce com o cardápio completo da Bacon.
  // Só mudam identidade/cor/login; mesas, garçom, módulos e integrador
  // são iguais aos da Bacon, para o treino ser fiel ao uso real.
  return {
    id: "loja_modelo", slug: "loja_modelo", nome: "Loja Modelo",
    usuarioLogin: "loja_modelo", senhaLogin: "123456", // SENHA DE TESTE — troque no Admin Master antes de loja real (ver README-DEPLOY.md)
    corTema: "#2563eb", logo: "assets/logo.svg",
    ifoodMerchantId: "", appTipoCobranca: "percent_pedido", appValorCobranca: 0.10,
    appDiaVencimento: 10, appSaldoAcumulado: 0, permiteCadastroMotoboy: true,
    modeloFrete: "por_km", taxaBase: 5, valorKm: 1.5, faixas: [],
    tipoRepasse: "integral", valorRepasse: 7,
    vaptvuptLojaId: "", modoIntegrador: "nova aba", // "nova aba" (padrão) ou "interno" — escolha do Admin Master, por loja
    exigeAprovacaoCaixa: true,
    modulos: { caixa: true, garcom: true, cardapio: true, integrador: true, entregador: true },
    garcons: [{ id: "g1", nome: "Garçom 1", comissaoPct: 10 }],
    mesas: Array.from({ length: 12 }, (_, i) => ({ numero: i + 1, ocupada: false }))
  };
}
export function novoPedido({ origem = "balcao", lojaId = "bacondelivery", itens = [], cliente = "", clienteTelefone = "", endereco = "", mesa = null, garcomId = null, distanciaKm = 0, taxa = 0 } = {}) {
  const valorPedido = itens.reduce((s, it) => s + Number(it.preco || 0) * Number(it.qtd || 1), 0);
  return {
    id: "ped-" + Date.now().toString(36) + Math.floor(Math.random() * 999),
    lojaId, origem, cliente, clienteTelefone, endereco, mesa, garcomId,
    itens, valorPedido: Number(valorPedido.toFixed(2)),
    distanciaKm: Number(distanciaKm || 0), taxa: Number(taxa || 0),
    valorMotoboy: 0, comissaoApp: 0, codigoConfirmacao: String(Math.floor(1000 + Math.random() * 9000)),
    status: "aguardando_aprovacao", criadoEm: new Date().toISOString()
  };
}
