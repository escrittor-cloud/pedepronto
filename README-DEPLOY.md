# PDV Bacon Delivery — Versão Completa para o Vercel

App web HTML5 multiloja, com sincronização em tempo real via Firebase Firestore.
Segue a mesma stack do VaptVupt: **HTML + Firestore + funções serverless (`/api/*`)**.

> **Não há domínio nem hospedagem fixos no código.** O mesmo projeto pode ser
> publicado no Vercel hoje e mudado de hospedagem/domínio depois sem alterar
> as telas nem a estrutura — ver a seção "Trocar de hospedagem ou domínio" no fim.

## O que vem neste projeto

| Arquivo / pasta | O que é |
|---|---|
| `index.html` | PDV completo: PDV (balcão/mesa/delivery), Mesas, Cozinha, Caixa, Garçons, Integrador, Admin Master, Admin da Loja |
| `cardapio.html` | Cardápio digital público do cliente — `cardapio.html?loja=bacondelivery` (ou `/loja/bacondelivery`) |
| `entregador.html` | App do entregador: login telefone + PIN, aceitar/recusar, confirmar com código |
| `js/menu.js` | Cardápio real da Bacon Delivery: **89 itens, 9 categorias, preços do WhatsMenu** |
| `js/core.js` | Regras puras: frete, repasse, taxa do app, caixa, comissão, leitura de pedido colado |
| `js/demo.js` | Banco DEMO em `localStorage` (quando o Firebase ainda não está configurado) |
| `firebase-config.js` | **PLACEHOLDERS apenas** — preencha com os dados do seu projeto Firebase |
| `api/ifood-polling.js` | Função serverless do iFood (placeholder com TODO) — `GET /api/ifood-polling?loja=ID` |
| `api/whatsapp-webhook.js` | Função serverless do webhook WhatsApp/Evolution + Gemini (placeholder) |
| `vercel.json` | Config do Vercel: rotas `/loja/:slug` → cardápio, `/entregador/:slug` → entregador, `/api/*` → funções |
| `assets/` | Imagens placeholder locais em SVG (burguer, dog, batata, bebida, combo, espetinho, jantinha, logo) — troque pelas fotos reais dos pratos quando tiver |
| `package.json` | Scripts de teste (`npm test`) |

## Fluxos

- **Balcão:** caixa atende sozinho, pedido vai para a cozinha.
- **Mesa:** garçom lança, pedido vai para caixa e cozinha. Comissão % do garçom calculada sobre as vendas finalizadas do dia.
- **Delivery / cardápio digital:** cliente pede no link público, entra no caixa, vai para a cozinha, depois para o integrador/entregador. Pode ir direto para o entregador.
- **Aprovação:** o Admin da Loja liga/desliga "exigir aprovação no caixa". Ligado = pedido fica `aguardando_aprovacao`; desligado = imprime direto no caixa e na cozinha.
- **Outras plataformas (iFood, WhatsDelivery, Anota Aí):** entram pelo Integrador (colar texto ou polling do iFood), voltam ao PDV aguardando finalização e vão para o motoboy.
- **Entregador:** `disponivel` → `aguardando_aceite` → `em_rota` → `entregue` (com código de confirmação do cliente). Repasse calculado por frete (por km ou faixas) e regra integral/fixo/porcentagem.
- **Caixa:** abertura com fundo de troco, sangria, suprimento, despesa, esperado na gaveta = fundo + vendas em dinheiro + suprimentos − sangrias − despesas, fechamento com contado × esperado (sobra/falta) e histórico.

## Coleções no Firestore (mesmas do VaptVupt)

- `lojas` — nome, slug, usuarioLogin, senhaLogin, ifoodMerchantId, appTipoCobranca, appValorCobranca, appDiaVencimento, permiteCadastroMotoboy, appSaldoAcumulado, modeloFrete, taxaBase, valorKm, tipoRepasse, valorRepasse, exigeAprovacaoCaixa, modulos, garcons, mesas
- `pedidos` — origem (balcao/mesa/delivery/cardapio/whatsapp/whatsdelivery/anotaai/ifood/manual), cliente, clienteTelefone, endereco, distanciaKm, valorPedido, taxa, valorMotoboy, comissaoApp, itens, status (aguardando_aprovacao, na_cozinha, pronto, disponivel, aguardando_aceite, em_rota, entregue, cancelado), codigoConfirmacao, mesa, garcomId, motoboyId
- `entregadores` — nome, telefone, pin, lojaId, vinculadoLoja, saldo, entregasConcluidas
- `pagamentos_entregadores` — acertos com motoboys
- `caixas` / `movimentacoes_caixa` — sessões e movimentos de caixa (novo neste PDV)

## Deploy passo a passo

### 1. Criar o projeto Firebase (grátis, plano Spark)
1. Acesse https://console.firebase.google.com → **Adicionar projeto** → nome, ex.: `pdv-bacon-delivery`.
2. **Build > Firestore Database > Criar banco de dados** → modo de produção → região `southamerica-east1` (São Paulo, se disponível).
3. **Regras do Firestore** — comece restritivo e libere conforme o uso. Exemplo inicial para teste (troque por regras com autenticação antes de ir para produção com dados reais):
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true; // TESTE APENAS — restrinja antes de produção
       }
     }
   }
   ```
4. **Configurações do projeto > Seus apps > Web (`</>`)** → registre o app → copie o `firebaseConfig`.

### 2. Preencher a configuração
Edite `firebase-config.js` e substitua todos os `SUA_...` / `SEU_...` pelos valores copiados.
Enquanto estiver com placeholders, o app abre em **modo DEMO** com aviso visível e não quebra.

> Nunca cole chaves reais em um repositório público. Se o repositório for público,
> preencha o arquivo só na sua máquina antes do deploy, ou use variáveis de ambiente.

### 3. Subir no GitHub (opcional, recomendado)
```bash
git init
git add .
git commit -m "PDV Bacon Delivery — versão completa Vercel + Firebase"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/pdv-bacon-delivery.git
git push -u origin main
```

### 4. Deploy no Vercel
**Opção A — pelo GitHub:**
1. https://vercel.com → **Add New > Project** → Importe o repositório.
2. Framework Preset: **Other**. Build Command: vazio. Output Directory: `.` (raiz).
3. **Deploy**.

**Opção B — arrastar a pasta:**
1. https://vercel.com/new → arraste esta pasta `pdv-vercel-completo`.
2. **Deploy**.

O Vercel vai gerar um endereço como `https://pdv-bacon-delivery.vercel.app`.
Links por loja (sem nada fixo no código):
- PDV: `https://SEU-DOMINIO/`
- Cardápio: `https://SEU-DOMINIO/loja/bacondelivery`
- Entregador: `https://SEU-DOMINIO/entregador/bacondelivery`

### 5. Variáveis de ambiente no Vercel (só quando for ligar as integrações)
Em **Project > Settings > Environment Variables**, adicione:
- `FIREBASE_SERVICE_ACCOUNT` — JSON completo da chave de conta de serviço do Firebase (Configurações do projeto > Contas de serviço > Gerar nova chave privada). **Só no Vercel, nunca no código.**
- `GEMINI_API_KEY` — chave gratuita do Google AI Studio, para ler pedidos colados do WhatsApp/WhatsDelivery.
- `IFOOD_CLIENT_ID` e `IFOOD_CLIENT_SECRET` — Portal do Desenvolvedor iFood (opcional).
Depois de adicionar, faça **Redeploy**. Sem essas variáveis, as funções `/api/*` respondem 501 explicando o que falta — o PDV continua funcionando com importação manual.

### 6. Testar em 1–2 lojas
1. Abra o PDV, crie/confira a loja **Bacon Delivery** no Admin Master.
2. Faça um pedido de balcão, um de mesa com garçom e um delivery pelo cardápio.
3. Confira a cozinha, o caixa (abrir → sangria → fechar) e o entregador (login de teste no modo DEMO: telefone `(48) 99999-0001`, PIN `1234`).
4. Só depois, preencha o iFood Merchant ID da loja no Admin Master e teste o polling.

## Trocar de hospedagem ou domínio depois

Sim — sem mexer na estrutura:
- **Domínio:** o domínio é só um endereço apontando para a hospedagem. No Vercel: **Settings > Domains > Add**. Para um domínio próprio, aponte o DNS para o Vercel (o painel mostra os registros). Para sair do Vercel, aponte o DNS para a nova hospedagem.
- **Hospedagem:** o projeto é HTML estático + funções serverless. Para mudar, suba a mesma pasta na nova hospedagem (Netlify, Cloudflare Pages, etc.) e recrie as variáveis de ambiente e as funções `/api/*` no formato da nova plataforma.
- **Dados:** ficam no Firebase, que é independente da hospedagem. Trocar de host ou domínio **não apaga lojas, pedidos nem entregadores**.
- **Links das lojas:** usam `?loja=slug` / `/loja/slug`, sem domínio fixo — continuam valendo no novo endereço.

## Limitações conhecidas

- **Modo DEMO:** sem Firebase, os dados ficam só no navegador/aba (localStorage). Caixa, cozinha e entregador só sincronizam no mesmo aparelho.
- **iFood / Gemini:** as funções em `api/` são placeholders com TODOs. O polling real do iFood e a leitura por IA do WhatsApp precisam das credenciais acima e da implementação do OAuth/eventos (o esqueleto e os comentários já indicam os passos, espelhando o VaptVupt).
- **Impressão:** usa `window.print()` (impressora do navegador). Impressora térmica dedicada (ESC/POS) precisa de um driver/serviço local — fora do escopo desta versão.
- **Login/senhas:** o campo `senhaLogin` da loja existe no modelo (como no VaptVupt), mas esta versão não impõe autenticação nas telas — adicione Firebase Auth antes de expor o Admin Master em produção.
- **Fotos:** as imagens em `assets/` são placeholders em SVG. Substitua por fotos reais dos pratos com o mesmo nome de arquivo.
