// Vercel Serverless Function — Webhook WhatsApp / Evolution API (placeholder)
// Rota: POST /api/whatsapp-webhook
// TODO (André): preencher GEMINI_API_KEY e FIREBASE_SERVICE_ACCOUNT no Vercel.
// Fluxo real (igual ao VaptVupt):
//   1. Receber o evento da Evolution API (mensagem do cliente / do cardápio).
//   2. Enviar o texto para o Gemini (GEMINI_API_KEY) pedindo JSON com
//      cliente, telefone, endereço, itens e total.
//   3. Gravar o pedido na coleção `pedidos` do Firestore
//      (origem: "whatsapp" ou "whatsdelivery", status: "disponivel").
//   4. O PDV recebe em tempo real via onSnapshot.
// Sem credenciais, responde 501 — o PDV continua funcionando com a
// importação manual (colar texto) na aba Integrador.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false, erro: "Use POST." });
  if (!process.env.GEMINI_API_KEY) {
    return res.status(501).json({ ok: false, erro: "Gemini não configurado: defina GEMINI_API_KEY no Vercel. Use a importação manual na aba Integrador." });
  }
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
    return res.status(501).json({ ok: false, erro: "Firebase Admin não configurado: defina FIREBASE_SERVICE_ACCOUNT." });
  }
  // TODO: implementar leitura com Gemini + gravação no Firestore aqui.
  return res.status(501).json({ ok: false, erro: "Webhook ainda não implementado neste projeto — ver README-DEPLOY.md." });
}
