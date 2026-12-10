// js/auth.js — Autenticação do PedePronto (PDV + Admin Master).
// Regras:
// - Cardápio digital (cardapio.html) é PÚBLICO e não usa este módulo.
// - PDV (index.html): login da LOJA (usuarioLogin + senhaLogin, modelo VaptVupt).
// - Admin Master (admin.html): Firebase Auth (e-mail/senha) OU, só para teste,
//   um PIN definido em js/master-pin.js. O PIN nunca vai hardcoded no repositório:
//   o arquivo js/master-pin.js é entregue vazio (placeholder) e está no .gitignore.
// - A sessão vive só em sessionStorage (fecha ao fechar a aba/navegador).
// - Senhas de loja ficam no documento da loja (Firestore/localStorage) como no
//   VaptVupt. Isso NÃO é autenticação forte: o caminho de produção recomendado
//   é Firebase Auth (ver README-DEPLOY.md). Nunca exiba valores de credenciais.
const SESSION_KEY = "pedepronto_sessao_v1";

export function getSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || (s.type !== "loja" && s.type !== "master")) return null;
    if (s.type === "loja" && !s.lojaId) return null;
    return s;
  } catch (e) { return null; }
}
export function setSession(sessao) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessao));
}
export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

// Login da loja: confere usuarioLogin + senhaLogin da loja.
// O usuário digitado manda: ele identifica a loja, não o link aberto.
// (Antes, o slug da URL mandava — digitar o usuário da Bacon no link da
// Loja Modelo caía na Modelo.) A senha vazia nunca autoriza.
export function loginLoja(db, { slug, usuario, senha }) {
  const u = String(usuario || "").trim().toLowerCase();
  const s = String(senha || "");
  if (!u || !s) throw new Error("Informe usuário e senha da loja.");
  const lojas = db?.lojas || [];
  const loja = lojas.find(l => String(l.usuarioLogin || "").trim().toLowerCase() === u) ||
    lojas.find(l => l.slug === slug || l.id === slug);
  if (!loja) throw new Error("Loja não encontrada.");
  if (!loja.senhaLogin) throw new Error("Esta loja ainda não tem senha. Peça ao Admin Master para definir a senha da loja.");
  if (String(loja.usuarioLogin || "").trim().toLowerCase() !== u || String(loja.senhaLogin) !== s) {
    throw new Error("Usuário ou senha da loja inválidos.");
  }
  return { type: "loja", lojaId: loja.id, slug: loja.slug, nome: loja.nome, usuario: u };
}

// PIN Master de teste: vem de js/master-pin.js (placeholder vazio no repositório).
export async function masterPinConfigured() {
  try {
    const m = await import("./master-pin.js");
    const pin = String(m.MASTER_PIN || "").trim();
    return Boolean(pin && !pin.includes("COLE_") && !pin.includes("SEU_"));
  } catch (e) { return false; }
}
export async function checkMasterPin(pin) {
  const m = await import("./master-pin.js");
  const esperado = String(m.MASTER_PIN || "").trim();
  return Boolean(esperado && !esperado.includes("COLE_") && String(pin || "") === esperado);
}

// Login do Master: 1º Firebase Auth (e-mail/senha), 2º PIN de teste (só se configurado).
// Retorna { type: "master", email?, via: "firebase-auth" | "pin-teste" }.
export async function loginMaster({ email, senha, pin, firebaseConfig, isFirebaseConfigured }) {
  const em = String(email || "").trim();
  const se = String(senha || "");
  const pi = String(pin || "").trim();
  if (em && se && isFirebaseConfigured && isFirebaseConfigured()) {
    try {
      const { initializeApp, getApps } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
      const { getAuth, signInWithEmailAndPassword } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
      const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
      const auth = getAuth(app);
      const cred = await signInWithEmailAndPassword(auth, em, se);
      return { type: "master", email: cred.user.email, via: "firebase-auth" };
    } catch (e) {
      // Se o Auth falhar e houver PIN, tenta o PIN; senão, devolve o erro do Auth.
      if (pi && await checkMasterPin(pi)) return { type: "master", email: em, via: "pin-teste" };
      throw new Error("Login Master inválido no Firebase Auth. Confira e-mail/senha e se o usuário existe em Authentication > Users.");
    }
  }
  if (pi && await checkMasterPin(pi)) return { type: "master", via: "pin-teste" };
  if (em || se) throw new Error("Firebase Auth não está configurado ou e-mail/senha inválidos. Para teste, use o PIN Master (ver README-DEPLOY.md).");
  throw new Error("Informe e-mail + senha do Master (Firebase Auth) ou o PIN Master de teste.");
}

// Status das credenciais de servidor: SÓ flags, nunca valores.
// O navegador não tem acesso às variáveis do Vercel, por isso o status aqui
// é "verificar no Vercel" — o valor nunca é exibido em tela nenhuma.
export function secretsStatus() {
  return [
    { nome: "IFOOD_CLIENT_ID", status: "não exibido — verificar em Vercel > Settings > Environment Variables" },
    { nome: "IFOOD_CLIENT_SECRET", status: "não exibido — verificar em Vercel > Settings > Environment Variables" },
    { nome: "GEMINI_API_KEY", status: "não exibido — verificar em Vercel > Settings > Environment Variables" },
    { nome: "FIREBASE_SERVICE_ACCOUNT", status: "não exibido — verificar em Vercel > Settings > Environment Variables" },
  ];
}
