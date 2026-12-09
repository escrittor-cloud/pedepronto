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
  const out = { cliente: "", clienteTelefone: "", endereco: "", itens: [], observacao: "", codigoExterno: "", origemPlataforma: "" };
  // Código da plataforma de origem (iFood / WhatsDelivery / Anota Aí / catálogo):
  // "Pedido iFood #1234", "Código: 9531", "Pedido #A1B2", "ifood 12345".
  const mCod = t.match(/(?:pedido|c[oó]digo|ifood|whatsdelivery|anota\s*a[ií]|cat[aá]logo)[^\n#\d]{0,20}#?\s*([A-Za-z0-9][A-Za-z0-9\-]{2,20})/i)
    || t.match(/#\s*([A-Za-z0-9][A-Za-z0-9\-]{2,20})/);
  if (mCod) out.codigoExterno = mCod[1];
  const tl = t.toLowerCase();
  if (tl.includes("ifood")) out.origemPlataforma = "ifood";
  else if (tl.includes("whatsdelivery") || tl.includes("whats delivery")) out.origemPlataforma = "whatsdelivery";
  else if (tl.includes("anota")) out.origemPlataforma = "anotaai";
  else if (tl.includes("catálogo") || tl.includes("catalogo")) out.origemPlataforma = "cardapio";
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
// --- Importação de cardápio por CSV (iFood / WhatsDelivery / outra) --------
// Formato: nome;categoria;preco;descricao;imagem (imagem opcional, URL ou
// arquivo em assets/). Aceita delimitador ";" ou "," e preço com vírgula
// (25,90) ou ponto (25.90). Cabeçalho em português ou inglês (nome/name,
// categoria/category, preco/price/valor, descricao/description,
// imagem/image/foto) — ou sem cabeçalho, na ordem acima.
// O CSV só vira itens da loja (produtosExtras): o MENU global da Bacon
// nunca é alterado. Linhas inválidas são puladas e listadas em `erros`;
// nomes duplicados mantêm o primeiro e contam em `duplicados`.
function _csvLinha(linha, delim) {
  const out = []; let cur = "", emAspas = false;
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i];
    if (c === '"') {
      if (emAspas && linha[i + 1] === '"') { cur += '"'; i++; }
      else emAspas = !emAspas;
    } else if (c === delim && !emAspas) { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out.map(s => s.trim());
}
function _csvNormalizar(s) {
  return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}
function _csvPreco(v, delim) {
  let s = String(v ?? "").trim().replace(/R\$\s*/i, "").replace(/\s/g, "");
  if (!s) return NaN;
  if (s.includes(",")) {
    // "1.234,56" (ponto = milhar) ou "25,90" (vírgula = decimal).
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (delim === ";" && (s.match(/\./g) || []).length > 1) {
    // "1.234.567" sem vírgula: pontos são milhares.
    s = s.replace(/\./g, "");
  }
  // Um único ponto sem vírgula ("25.90") é decimal e fica como está.
  const n = Number(s);
  return Number.isFinite(n) ? Number(n.toFixed(2)) : NaN;
}
function _csvSlug(nome) {
  return _csvNormalizar(nome).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "item";
}
const _CSV_CABECALHO = { nome: "nome", name: "nome", item: "nome", produto: "nome", categoria: "categoria", category: "categoria", preco: "preco", price: "preco", valor: "preco", descricao: "descricao", description: "descricao", imagem: "imagem", image: "imagem", foto: "imagem" };
export function parseMenuCSV(texto) {
  const linhas = String(texto || "").split(/\r?\n/).map((s, i) => ({ n: i + 1, s: s.trim() })).filter(l => l.s);
  const out = { itens: [], erros: [], duplicados: 0, totalLinhas: 0 };
  if (!linhas.length) { out.erros.push("Arquivo vazio."); return out; }
  const primeira = linhas[0].s;
  const nPontoVirgula = (primeira.match(/;/g) || []).length;
  const nVirgula = (primeira.match(/,/g) || []).length;
  const delim = nPontoVirgula >= nVirgula ? ";" : ",";
  const cab = _csvLinha(primeira, delim).map(_csvNormalizar).map(c => _CSV_CABECALHO[c] || "");
  const temCabecalho = cab.includes("nome") && cab.includes("preco");
  const idx = temCabecalho
    ? { nome: cab.indexOf("nome"), categoria: cab.indexOf("categoria"), preco: cab.indexOf("preco"), descricao: cab.indexOf("descricao"), imagem: cab.indexOf("imagem") }
    : { nome: 0, categoria: 1, preco: 2, descricao: 3, imagem: 4 };
  const dados = temCabecalho ? linhas.slice(1) : linhas;
  out.totalLinhas = dados.length;
  const vistos = new Set(); const ids = new Set();
  for (const { n, s } of dados) {
    const c = _csvLinha(s, delim);
    const nome = (c[idx.nome] || "").trim();
    if (!nome) { out.erros.push(`Linha ${n}: sem nome do item.`); continue; }
    const preco = _csvPreco(idx.preco >= 0 ? c[idx.preco] : "", delim);
    if (!Number.isFinite(preco) || preco <= 0) { out.erros.push(`Linha ${n} (${nome}): preço inválido ("${idx.preco >= 0 ? (c[idx.preco] || "") : ""}").`); continue; }
    const chave = _csvNormalizar(nome);
    if (vistos.has(chave)) { out.duplicados++; out.erros.push(`Linha ${n} (${nome}): duplicado — mantido o primeiro.`); continue; }
    vistos.add(chave);
    let id = "csv-" + _csvSlug(nome); let suf = 2;
    while (ids.has(id)) { id = "csv-" + _csvSlug(nome) + "-" + (suf++); }
    ids.add(id);
    out.itens.push({
      id,
      cat: (idx.categoria >= 0 ? (c[idx.categoria] || "") : "").trim() || "Geral",
      nome,
      desc: (idx.descricao >= 0 ? (c[idx.descricao] || "") : "").trim(),
      preco,
      imagem: (idx.imagem >= 0 ? (c[idx.imagem] || "") : "").trim()
    });
  }
  return out;
}
export function contarPorCategoria(itens) {
  const out = {};
  for (const it of (itens || [])) { const c = (it && it.cat) || "Geral"; out[c] = (out[c] || 0) + 1; }
  return out;
}
// Aplica os itens importados numa loja (função pura, sem DOM).
// - "adicionar": soma aos produtosExtras, sem duplicar nomes que a loja
//   já tem (no cardápio base ou nos extras). Não muda usarApenasImportado.
// - "substituir": produtosExtras vira só os itens importados e a loja passa
//   a usar SÓ eles (usarApenasImportado = true) — o cardápio base some do
//   PDV e do cardápio público dessa loja até reverter (ver
//   restaurarCardapioBase). O MENU global nunca é tocado.
// menuBase é o cardápio base da loja (ex.: MENU) — só para dedup em "adicionar".
export function aplicarImportacaoCardapio(loja, itens, modo = "adicionar", menuBase = []) {
  const novos = Array.isArray(itens) ? itens : [];
  if (modo === "substituir") {
    return { loja: { ...loja, produtosExtras: novos, usarApenasImportado: true }, adicionados: novos.length, ignorados: [] };
  }
  const existentes = new Set([
    ...(Array.isArray(menuBase) ? menuBase : []).map(p => _csvNormalizar(p.nome)),
    ...(Array.isArray(loja && loja.produtosExtras) ? loja.produtosExtras : []).map(p => _csvNormalizar(p.nome))
  ]);
  const aceitos = []; const ignorados = [];
  for (const it of novos) {
    if (existentes.has(_csvNormalizar(it.nome))) { ignorados.push(it.nome); continue; }
    existentes.add(_csvNormalizar(it.nome)); aceitos.push(it);
  }
  return {
    loja: { ...loja, produtosExtras: [...(Array.isArray(loja && loja.produtosExtras) ? loja.produtosExtras : []), ...aceitos] },
    adicionados: aceitos.length, ignorados
  };
}
// Desfaz uma importação com "substituir": volta ao cardápio base da loja.
export function restaurarCardapioBase(loja) {
  return { ...loja, produtosExtras: [], usarApenasImportado: false };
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
// --- Slug: aceitar underline (loja_modelo fica loja_modelo) ----------------
// Antes o formulário removia "_" e "loja_modelo" virava "lojamodelo".
// Agora "_" é válido no slug; só saem acentos, espaços (viram "-") e
// caracteres que não são letra, número, "-" ou "_".
export function sanitizarSlug(slug, nome = "") {
  let s = String(slug || "").trim().toLowerCase();
  if (!s && nome) s = String(nome).trim().toLowerCase();
  s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  s = s.replace(/[\s.]+/g, "-");
  s = s.replace(/[^a-z0-9-_]/g, "");
  s = s.replace(/-+/g, "-").replace(/_+/g, "_");
  s = s.replace(/^[-_]+|[-_]+$/g, "");
  return s;
}

// --- Garçom: editar nome/% e excluir (funções puras, sem DOM) ---------------
export function editarGarcom(garcons, id, { nome, comissaoPct } = {}) {
  const lista = Array.isArray(garcons) ? [...garcons] : [];
  const i = lista.findIndex(g => g.id === id);
  if (i < 0) return lista;
  const g = { ...lista[i] };
  if (nome !== undefined) { const n = String(nome).trim(); if (n) g.nome = n; }
  if (comissaoPct !== undefined) { const p = Number(comissaoPct); if (Number.isFinite(p)) g.comissaoPct = Math.max(0, Math.min(100, p)); }
  lista[i] = g;
  return lista;
}
export function removerGarcom(garcons, id) {
  return (Array.isArray(garcons) ? garcons : []).filter(g => g.id !== id);
}

// --- PDV clássico: formas de pagamento e troco -------------------------------
export const FORMAS_PAGAMENTO = ["dinheiro", "cartão", "pix", "carnê", "boleto"];
export function normalizarFormaPagamento(f) {
  const s = String(f || "").trim().toLowerCase();
  const v = { cartao: "cartão", carne: "carnê" }[s] || s;
  return FORMAS_PAGAMENTO.includes(v) ? v : "dinheiro";
}
// Troco = recebido − total (nunca negativo); falta = o que ainda falta pagar.
export function calcTroco(total, recebido) {
  const t = Number(total || 0), r = Number(recebido || 0);
  return {
    total: Number(t.toFixed(2)), recebido: Number(r.toFixed(2)),
    troco: Number(Math.max(0, r - t).toFixed(2)),
    falta: Number(Math.max(0, t - r).toFixed(2)),
    pago: r >= t,
  };
}

// --- Busca no cardápio (PDV e cardápio público usam a mesma) ----------------
// Antes o buscador do PDV só casava nome+desc exatos (sem acento, sem
// categoria) e o cardápio público não tinha buscador nenhum — por isso o
// André achou que "não funciona". Agora: sem acento, sem maiúscula, casa
// nome, descrição, categoria e id do produto.
export function normalizarBusca(q) {
  return String(q || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
export function filtrarMenu(menu, q) {
  const termo = normalizarBusca(q);
  if (!termo) return [...(menu || [])];
  return (menu || []).filter(p =>
    normalizarBusca([p.nome, p.desc, p.cat, p.id].filter(Boolean).join(" ")).includes(termo));
}

// --- Enumerar itens do pedido: A, B, C... (um por linha, não por unidade) ---
export function enumerarItens(itens) {
  return (itens || []).map((it, i) => ({
    ...it,
    letra: String.fromCharCode(65 + (i % 26)) + (i >= 26 ? String(Math.floor(i / 26) + 1) : ""),
  }));
}

// --- Mesa x delivery: o que mostrar ------------------------------------------
// Mesa (e balcão) não têm entrega: não mostrar taxa nem valor do motoboy.
// Delivery mostra taxa/moto e, como código principal, o código da
// plataforma de origem (iFood / WhatsDelivery / catálogo online).
export function mostrarTaxas(pedido) {
  const o = String(pedido?.origem || "").toLowerCase();
  return ["delivery", "cardapio", "ifood", "whatsdelivery", "anotaai", "whatsapp"].includes(o);
}
export function codigoPrincipalPedido(p) {
  const ext = String(p?.codigoExterno || "").trim();
  if (ext) return ext;
  const conf = String(p?.codigoConfirmacao || "").trim();
  if (conf) return conf;
  return p?.id ? "#" + String(p.id).slice(-6) : "";
}
export function origemPlataformaLabel(origem) {
  const o = String(origem || "").toLowerCase();
  return { ifood: "iFood", whatsdelivery: "WhatsDelivery", anotaai: "Anota Aí", cardapio: "Catálogo online", whatsapp: "WhatsApp", delivery: "Delivery", mesa: "Mesa", balcao: "Balcão" }[o] || origem || "";
}

// --- Endereço completo da loja (URL inteira, não só o slug) ------------------
export function enderecoLoja(base, slug) {
  const b = String(base || "").replace(/\/+$/, "") || "https://pedepronto-pdv.vercel.app";
  const s = encodeURIComponent(String(slug || ""));
  return {
    pdv: `${b}/loja/${s}`,
    cardapio: `${b}/cardapio/${s}`,
    cardapioHtml: `${b}/cardapio.html?loja=${s}`,
    entregador: `${b}/entregador/${s}`,
    admin: `${b}/admin`,
  };
}

export function seedStore() {
  return {
    id: "bacondelivery", slug: "bacondelivery", nome: "Bacon Delivery",
    usuarioLogin: "bacondelivery", senhaLogin: "123456", // SENHA DE TESTE — troque no Admin Master antes de loja real (ver README-DEPLOY.md)
    corTema: "#e11d48", logo: "assets/burguer.svg", icone: "assets/burguer.svg", // ícone da loja/app — editável no Admin Master e no Admin da Loja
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
    corTema: "#2563eb", logo: "assets/pedepronto-icon.webp", icone: "assets/pedepronto-icon.webp", // ícone da loja/app — editável no Admin Master e no Admin da Loja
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
export function novoPedido({ origem = "balcao", lojaId = "bacondelivery", itens = [], cliente = "", clienteTelefone = "", endereco = "", mesa = null, garcomId = null, distanciaKm = 0, taxa = 0, codigoExterno = "", origemPlataforma = "", formaPagamento = "", valorRecebido = null, troco = 0 } = {}) {
  const valorPedido = itens.reduce((s, it) => s + Number(it.preco || 0) * Number(it.qtd || 1), 0);
  return {
    id: "ped-" + Date.now().toString(36) + Math.floor(Math.random() * 999),
    lojaId, origem, cliente, clienteTelefone, endereco, mesa, garcomId,
    itens, valorPedido: Number(valorPedido.toFixed(2)),
    distanciaKm: Number(distanciaKm || 0), taxa: Number(taxa || 0),
    valorMotoboy: 0, comissaoApp: 0, codigoConfirmacao: String(Math.floor(1000 + Math.random() * 9000)),
    // Código da plataforma de origem (iFood/WhatsDelivery/catálogo): é o
    // código principal do pedido de delivery; o interno (#id) fica secundário.
    codigoExterno: String(codigoExterno || "").trim(),
    origemPlataforma: String(origemPlataforma || "").trim(),
    // Pagamento (PDV clássico / Caixa): forma, valor recebido e troco.
    formaPagamento: String(formaPagamento || "").trim(),
    valorRecebido: valorRecebido === null || valorRecebido === undefined ? null : Number(valorRecebido),
    troco: Number(troco || 0),
    status: "aguardando_aprovacao", criadoEm: new Date().toISOString()
  };
}
