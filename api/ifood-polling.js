// Vercel Serverless Function — iFood polling (placeholder, espelha o VaptVupt)
// Rota: GET /api/ifood-polling?loja=ID_DA_LOJA
// TODO (André): preencher as variáveis no Vercel:
//   IFOOD_CLIENT_ID, IFOOD_CLIENT_SECRET, FIREBASE_SERVICE_ACCOUNT
// Fluxo real (igual ao VaptVupt):
//   1. Trocar client_id/secret por access_token no OAuth do iFood.
//   2. GET /order/v1.0/events:polling com o merchantId da loja (ifoodMerchantId).
//   3. Para cada evento novo, gravar/atualizar o pedido na coleção `pedidos`
//      do Firestore (origem: "ifood", status: "disponivel").
//   4. Responder { ok: true, eventos: n }.
// Sem credenciais, responde 501 com mensagem clara — nunca quebra o PDV.
export default async function handler(req, res) {
  const loja = req.query?.loja || "";
  if (!process.env.IFOOD_CLIENT_ID || !process.env.IFOOD_CLIENT_SECRET) {
    return res.status(501).json({ ok: false, erro: "iFood não configurado: defina IFOOD_CLIENT_ID e IFOOD_CLIENT_SECRET nas variáveis de ambiente do Vercel." });
  }
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
    return res.status(501).json({ ok: false, erro: "Firebase Admin não configurado: defina FIREBASE_SERVICE_ACCOUNT." });
  }
  // TODO: implementar OAuth + polling do iFood aqui.
  return res.status(501).json({ ok: false, loja, erro: "Polling do iFood ainda não implementado neste projeto — ver README-DEPLOY.md, seção iFood." });
}
