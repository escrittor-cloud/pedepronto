// js/tema.js — Cor da loja + fotos do cardápio (PedePronto).
// Puro, sem Firebase e sem DOM (exceto aplicarTema, que escreve CSS vars).
// Testável com node.
//
// COR DA LOJA
// Cada loja tem uma corTema (ex.: "#16a34a" verde, "#e11d48" rosa da Bacon).
// Dela derivam 4 tons, do mais forte ao quase branco:
//   --cor-loja       = cor base da loja
//   --cor-modulo-1   = base (mais forte)      -> PDV, Admin Master
//   --cor-modulo-2   = base + 35% branco      -> Mesas / Garçom, Garçons, Admin da Loja
//   --cor-modulo-3   = base + 65% branco      -> Cozinha, Integrador
//   --cor-modulo-4   = base + 88% branco      -> Caixa / Loja (quase branco)
// Exemplo do André: loja verde -> módulo X verde fraco, módulo Y verde mais
// fraco, módulo B verde quase branco. É exatamente esta escala.
//
// FOTOS DO CARDÁPIO
// Cada produto tem `imagem` (caminho em assets/, URL http(s) ou data URL).
// `img` continua existindo como fallback (placeholder SVG por categoria).
// resolverImagemProduto() escolhe: imagem -> img -> placeholder da categoria.

export const COR_PADRAO = "#e11d48"; // rosa da Bacon Delivery (cor atual)

export const MODULO_CORES = {
  pdv: "--cor-modulo-1",       // mais forte
  mesas: "--cor-modulo-2",
  cozinha: "--cor-modulo-3",
  caixa: "--cor-modulo-4",     // quase branco
  garcons: "--cor-modulo-2",
  integrador: "--cor-modulo-3",
  master: "--cor-modulo-1",
  loja: "--cor-modulo-2",
  cardapio: "--cor-modulo-1",
  entregador: "--cor-modulo-2",
};

// Nome amigável de cada tom, para mostrar a prévia no Admin.
export const MODULO_ROTULOS = {
  "--cor-modulo-1": "Módulo 1 — PDV / Admin Master (mais forte)",
  "--cor-modulo-2": "Módulo 2 — Mesas, Garçons, Admin da Loja",
  "--cor-modulo-3": "Módulo 3 — Cozinha, Integrador",
  "--cor-modulo-4": "Módulo 4 — Caixa / Loja (quase branco)",
};

const PLACEHOLDER_POR_CATEGORIA = {
  "Combos Promocionais": "assets/combo.svg",
  "Espetinhos": "assets/espetinho.svg",
  "Jantinha": "assets/jantinha.svg",
  "Burguer Tradicional": "assets/burguer.svg",
  "Burguer Especial": "assets/burguer.svg",
  "Dog Prensado Tradicional": "assets/dog.svg",
  "Dog Especiais": "assets/dog.svg",
  "Porções": "assets/batata.svg",
  "Bebidas": "assets/bebida.svg",
};
export const PLACEHOLDER_GERAL = "assets/burguer.svg";

// --- Cor: normalização / mistura -------------------------------------------
export function normalizarCor(cor) {
  let c = String(cor || "").trim();
  if (!c) return COR_PADRAO;
  if (!c.startsWith("#")) c = "#" + c;
  if (/^#[0-9a-fA-F]{3}$/.test(c)) {
    c = "#" + c.slice(1).split("").map(ch => ch + ch).join("");
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(c)) return COR_PADRAO;
  return c.toLowerCase();
}
export function hexParaRgb(hex) {
  const c = normalizarCor(hex);
  return { r: parseInt(c.slice(1, 3), 16), g: parseInt(c.slice(3, 5), 16), b: parseInt(c.slice(5, 7), 16) };
}
export function rgbParaHex({ r, g, b }) {
  const h = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}
// Mistura a cor com branco (pct 0..1). pct=0 volta a cor, pct=1 volta branco.
export function clarear(hex, pct) {
  const { r, g, b } = hexParaRgb(hex);
  const p = Math.max(0, Math.min(1, Number(pct) || 0));
  return rgbParaHex({ r: r + (255 - r) * p, g: g + (255 - g) * p, b: b + (255 - b) * p });
}
// Mistura a cor com preto (pct 0..1). Usado para hover / borda escura.
export function escurecer(hex, pct) {
  const { r, g, b } = hexParaRgb(hex);
  const p = Math.max(0, Math.min(1, Number(pct) || 0));
  return rgbParaHex({ r: r * (1 - p), g: g * (1 - p), b: b * (1 - p) });
}
// Texto legível sobre a cor: claro sobre cor escura, escuro sobre cor clara.
export function corTextoSobre(hex) {
  const { r, g, b } = hexParaRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "#1f2937" : "#ffffff";
}

export function gerarTema(corBase) {
  const base = normalizarCor(corBase);
  const tema = {
    base,
    modulo1: base,
    modulo2: clarear(base, 0.35),
    modulo3: clarear(base, 0.65),
    modulo4: clarear(base, 0.88),
    modulo1Escuro: escurecer(base, 0.15),
  };
  tema.textoModulo1 = corTextoSobre(tema.modulo1);
  tema.textoModulo2 = corTextoSobre(tema.modulo2);
  tema.textoModulo3 = corTextoSobre(tema.modulo3);
  tema.textoModulo4 = corTextoSobre(tema.modulo4); // quase branco -> texto escuro
  return tema;
}

// Aplica o tema no documento: escreve as variáveis CSS usadas por todas as
// páginas (index, cardápio, entregador, admin). Sem cor válida, usa a padrão.
export function aplicarTema(corBase, alvo) {
  const t = gerarTema(corBase);
  const el = alvo || (typeof document !== "undefined" ? document.documentElement : null);
  if (!el || !el.style || typeof el.style.setProperty !== "function") return t;
  const s = el.style;
  s.setProperty("--cor-loja", t.base);
  s.setProperty("--cor-modulo-1", t.modulo1);
  s.setProperty("--cor-modulo-2", t.modulo2);
  s.setProperty("--cor-modulo-3", t.modulo3);
  s.setProperty("--cor-modulo-4", t.modulo4);
  s.setProperty("--cor-modulo-1-escuro", t.modulo1Escuro);
  s.setProperty("--cor-modulo-1-texto", t.textoModulo1);
  s.setProperty("--cor-modulo-2-texto", t.textoModulo2);
  s.setProperty("--cor-modulo-3-texto", t.textoModulo3);
  s.setProperty("--cor-modulo-4-texto", t.textoModulo4);
  return t;
}

// --- Fotos do cardápio ------------------------------------------------------
export function resolverImagemProduto(p) {
  if (!p) return PLACEHOLDER_GERAL;
  const img = String(p.imagem || p.img || "").trim();
  if (!img) return PLACEHOLDER_POR_CATEGORIA[p.cat] || PLACEHOLDER_GERAL;
  if (img.startsWith("data:") || img.startsWith("http://") || img.startsWith("https://") || img.startsWith("/") || img.startsWith("assets/")) return img;
  // Só o nome do arquivo: procura em assets/.
  return "assets/" + img.replace(/^\.\//, "");
}

// Ícone geral do PedePronto (app): assets/pedepronto-icon.webp — é o
// ícone padrão de qualquer loja que não tenha ícone próprio.
// Ícone da loja/app: campo `icone` da loja (editável no Admin Master e no
// Admin da Loja), com fallback para `logo` e para o ícone geral.
export const ICONE_PEDEPRONTO = "assets/pedepronto-icon.webp";
export function resolverIconeLoja(loja) {
  const ic = String((loja && (loja.icone || loja.logo)) || "").trim();
  // "assets/logo.svg" era o logo genérico antigo (BACON DELIVERY) que a
  // Loja Modelo herdou — trata como sem ícone, para usar o ícone geral.
  if (!ic || ic === "assets/logo.svg") return ICONE_PEDEPRONTO;
  return resolverImagemProduto({ imagem: ic });
}

// Mescla o cardápio base (js/menu.js) com as alterações da loja.
// loja.produtos = { [idDoProduto]: { nome?, desc?, preco?, imagem? } }
// loja.produtosExtras = [ { id, cat, nome, desc, preco, imagem } ]
// Devolve uma lista nova; o MENU original nunca é alterado.
// Se loja.usarApenasImportado for true (importação CSV com "substituir"),
// o cardápio base NÃO entra: só os itens importados (produtosExtras).
export function cardapioDaLoja(menuBase, loja) {
  const base = Array.isArray(menuBase) ? menuBase : [];
  const soImportado = Boolean(loja && loja.usarApenasImportado);
  const overrides = (loja && loja.produtos) || {};
  const merged = soImportado ? [] : base.map(p => {
    const ov = overrides[p.id] || {};
    const prod = { ...p, ...ov };
    prod.imagem = resolverImagemProduto(prod);
    prod.img = prod.imagem;
    return prod;
  });
  const extras = Array.isArray(loja && loja.produtosExtras) ? loja.produtosExtras : [];
  for (const e of extras) {
    if (!e || !e.id || !e.nome) continue;
    const prod = { ...e, imagem: resolverImagemProduto(e), img: resolverImagemProduto(e) };
    merged.push(prod);
  }
  return merged;
}
// Categorias do cardápio da loja, na ordem em que aparecem — inclui
// categorias de itens importados por CSV (as de CATEGORIAS, do MENU base,
// não as teriam). Usado para agrupar PDV, PDV Clássico e cardápio público.
export function categoriasDoCardapio(menu) {
  return [...new Set((Array.isArray(menu) ? menu : []).map(p => p.cat || "Geral"))];
}

// Validação leve para o campo de imagem do formulário de produto.
// Data URL muito grande estoura o documento do Firestore — o README orienta
// a trocar por arquivo em assets/ nesses casos.
export function validarImagemDataUrl(dataUrl) {
  if (!dataUrl) return { ok: true, aviso: "" };
  if (!String(dataUrl).startsWith("data:image/")) return { ok: false, aviso: "Arquivo inválido: escolha uma imagem (JPG, PNG ou WebP)." };
  if (dataUrl.length > 300 * 1024) {
    return { ok: true, aviso: "Foto grande (mais de ~300 KB como data URL). Funciona para teste, mas para loja real prefira subir a foto em assets/ e usar o nome do arquivo no campo de imagem." };
  }
  return { ok: true, aviso: "" };
}
