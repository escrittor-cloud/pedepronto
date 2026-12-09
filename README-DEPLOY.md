# PDV Bacon Delivery — Versão Completa para o Vercel

> ⚠️ **SEGURANÇA — LEIA ANTES DE DIVULGAR QUALQUER LINK (correção 08/12/2026)**
> A versão anterior deixava o PDV, o Admin Master e a integração do Firebase
> abertos para qualquer pessoa com o link. **Não compartilhe o link antigo
> publicamente.** Depois desta correção:
> - **Cardápio digital é público** (sem login) — pode divulgar.
> - **PDV (`/loja/:slug`) exige login da loja** (usuarioLogin + senha).
> - **Admin Master (`/admin.html`) exige login Master** (Firebase Auth, ou PIN
>   de teste só para testar — ver abaixo).
> - **Admin da Loja** só aparece depois do login da loja ou do Master.
> - **Credenciais nunca aparecem na tela**: só "configurada / não configurada".
> Para aplicar a correção: faça commit + push no GitHub e aguarde o redeploy
> no Vercel. O link antigo continua o mesmo endereço, mas agora abre a tela
> de login em vez do PDV.


App web HTML5 multiloja, com sincronização em tempo real via Firebase Firestore.
Segue a mesma stack do VaptVupt: **HTML + Firestore + funções serverless (`/api/*`)**.

> **Não há domínio nem hospedagem fixos no código.** O mesmo projeto pode ser
> publicado no Vercel hoje e mudado de hospedagem/domínio depois sem alterar
> as telas nem a estrutura — ver a seção "Trocar de hospedagem ou domínio" no fim.

## Loja Modelo — treino sem tocar na Bacon Delivery (08/12/2026)

A **Bacon Delivery é uma loja real e futura cliente** — por isso o treino
não é feito nela. Existe uma segunda loja de seed, a **Loja Modelo**
(slug `loja_modelo`, cor azul `#2563eb`, para não confundir com o rosa
`#e11d48` da Bacon), com o **mesmo cardápio completo da Bacon copiado**:
os 89 itens são o MENU global compartilhado em `js/menu.js`, e cada loja
o recebe via `cardapioDaLoja(MENU, loja)` — nada é duplicado. Mesmas
12 mesas, mesmo garçom, todos os módulos ligados, modo do integrador
"nova aba" (padrão).

| Link | Para quê | Login |
|---|---|---|
| PDV: `/loja/loja_modelo` | Treino da equipe (balcão, mesa, delivery, caixa) | Sim — usuário `loja_modelo` / senha de teste `123456` |
| Cardápio público: `/cardapio/loja_modelo` | Treino de pedido pelo cardápio | Não |
| Entregador: `/entregador/loja_modelo` | Treino do motoboy | Sim — telefone `(48) 99999-0002`, PIN `1234` (DEMO) |
| Admin Master: `/admin.html` | Criar/editar lojas | Sim — Firebase Auth (ou PIN de teste) |

**Use a Loja Modelo para:** lançar pedidos de balcão, mesa com garçom e
delivery, errar de propósito (sangria, fechamento com diferença, cancelamento),
trocar o modo do integrador de nova aba para interno — tudo sem sujar
pedidos, caixa ou clientes da Bacon Delivery.

**No Firebase (site já no ar):** o seed só vale para DEMO/local novo.
Se o Firestore já tem só a Bacon, crie a Loja Modelo uma vez no
**Admin Master > Criar loja**, com nome `Loja Modelo`, slug
`loja_modelo`, usuário de login `loja_modelo` e senha `123456` (teste —
troque antes de virar loja real). Depois disso ela aparece nos links
acima, com o cardápio da Bacon, e a Bacon continua intocada.
**Atenção:** a Loja Modelo que o André já criou no ar foi feita com
hífen, como `loja-modelo` — os links dela no ar são
`/loja/loja-modelo` e `/cardapio/loja-modelo`. O seed local continua
`loja_modelo` (o formulário agora aceita underline, então uma próxima
loja pode ser criada com `_` sem virar `lojamodelo`).

## Novidades — lote de testes de 08/12/2026 (tarde)

Tudo que o André pediu nos testes da Loja Modelo, entregue neste zip:

1. **Editar loja já criada (Admin Master):** em `/admin.html` e na aba
   Admin Master do PDV, cada loja tem campos para trocar **nome, usuário
   de login, senha** (em branco = mantém a atual) e **ícone**. Antes só
   dava para definir isso na criação.
2. **Ícone da loja/app editável:** campo `icone` por loja (URL ou arquivo
   em `assets/`), na criação e na edição, no Admin Master e no Admin da
   Loja. O ícone aparece no cabeçalho do PDV e do cardápio público.
3. **Endereço completo da loja:** o Admin Master, a aba Admin Master do
   PDV e o Admin da Loja mostram a **URL inteira** de cada loja
   (ex.: `https://pedepronto-pdv.vercel.app/loja/loja-modelo`), com link
   clicável para PDV, cardápio e entregador — não só o slug.
4. **Slug com underline:** o formulário de criar loja aceitava só
   `[a-z0-9-]` e transformava `loja_modelo` em `lojamodelo`. Agora
   `sanitizarSlug()` (em `js/core.js`) aceita `_`: `loja_modelo` fica
   `loja_modelo`. A Loja Modelo que já está no ar foi criada como
   `loja-modelo` (com hífen, que sempre funcionou) e continua valendo.
5. **Garçom editável:** na aba Garçons, cada garçom tem campos para
   trocar **nome e % de comissão** (botão Salvar) e botão **Excluir**.
   Antes só dava para cadastrar.
6. **Cardápio/PDV:**
   - **Buscador corrigido:** o buscador do PDV só casava nome+descrição
     exatos e o **cardápio público não tinha buscador nenhum** — por isso
     parecia "não funcionar". Agora PDV e cardápio usam a mesma busca
     (`filtrarMenu`, em `js/core.js`): sem acento, sem maiúscula/minúscula,
     casa nome, descrição, **categoria** e **código** do produto, com
     contador de resultados e aviso de "nenhum item encontrado".
   - **Categorias visíveis:** o PDV agora agrupa os produtos por
     categoria, com título e quantidade (ex.: "Porções (7)"), igual ao
     cardápio público.
   - **Carrinho no canto direito:** janela fixa à direita do PDV, com os
     itens entrando e somando na hora (no celular empilha abaixo do menu).
   - **Observação por item no carrinho:** cada item tem campo de obs
     (ex.: "sem tomate" no combo casal) — a obs vai para o pedido, para
     a cozinha e para o cupom.
   - **Pedido atual logo abaixo do carrinho:** o último pedido em
     andamento fica ali até ser finalizado ou cancelado.
   - **Itens enumerados A, B, C:** no carrinho, no pedido, na cozinha e
     no cupom — um por linha, não por unidade.
7. **Mesa x delivery:**
   - Pedido de **mesa** (e balcão) **não mostra taxa de entrega nem
     valor do motoboy** — só o total.
   - Pedido de **delivery** mostra como **código principal o código da
     plataforma de origem** (iFood / WhatsDelivery / catálogo online),
     em destaque; o código interno e o de confirmação ficam como
     secundários. O pedido tem os campos novos `codigoExterno` e
     `origemPlataforma` (preenchidos na criação manual, na importação
     colada — que lê "Pedido iFood #1234", "Código: 7788" — e no
     cardápio online). O entregador também vê o código externo em
     destaque.
8. **PDV Clássico (venda rápida no balcão):** nova aba **PDV Clássico**
   no PDV, como a tela de referência do André: grade de produtos por
   categoria, busca por **referência/código** (ex.: `burg-bacon`) ou
   nome, **teclado numérico** (0–9, ponto, C, Enter), quantidade,
   carrinho com obs e enumeração A/B/C, **forma de pagamento**
   (dinheiro, cartão, Pix, carnê, boleto), **cálculo de troco**
   (valor recebido − total, com aviso de quanto falta) e **cupom**
   com impressão. A venda fecha como pedido `entregue` com a forma
   de pagamento registrada.
   - **Pedido de mesa finalizado no Caixa:** pedidos de mesa/balcão
     com status `pronto` aparecem na aba **Caixa / Loja** em "Pedidos
     prontos aguardando pagamento", com forma de pagamento, valor
     recebido e botão **Receber e finalizar** (com troco). Antes o
     pedido de mesa finalizado só aparecia no fim, clicando em
     Caixa/Loja, sem lugar para receber.

## Importar cardápio por CSV — 09/12/2026 (iFood / WhatsDelivery / outra)

Botão **"Importar cardápio por CSV"** no **Admin Master** (`/admin.html`,
no cartão de criar loja) e no PDV, aba **Admin da Loja** (cartão
"Importar cardápio por CSV"). É **importação por arquivo** — não é a API
do iFood (essa precisaria das credenciais do lojista e não está incluída).

**Formato do CSV** (modelo em `assets/modelo-cardapio.csv`):

```csv
nome;categoria;preco;descricao;imagem
Dog Duplo Bacon;Lanches;28,90;Dog com bacon crocante;
X-Bacon;Lanches;25.90;;assets/burguer.svg
```

- Colunas: `nome`, `categoria`, `preco`, `descricao`, `imagem`
  (a imagem é opcional — URL ou arquivo em `assets/`).
- Delimitador `;` ou `,`; preço com vírgula (`25,90`) ou ponto (`25.90`),
  com ou sem `R$`; cabeçalho em português ou inglês
  (`name/category/price/description/image`) — ou sem cabeçalho, na ordem
  acima. Campos com vírgula dentro vão entre aspas.
- **Prévia antes de confirmar:** quantidade de itens válidos, contagem
  por categoria e as linhas com erro (sem nome, preço inválido,
  duplicado). Duplicados mantêm o primeiro.
- **Adicionar aos itens atuais:** soma os importados ao cardápio da
  loja, sem duplicar nomes que já existem.
- **Substituir o cardápio:** a loja passa a usar **só os itens
  importados** (`usarApenasImportado = true`) — o cardápio base some do
  PDV e do cardápio público dessa loja. Dá para reverter com o botão
  **"Limpar importação (voltar ao cardápio base)"**.
- Os itens importados vão para `loja.produtosExtras` — o **MENU global
  da Bacon (89 itens) nunca é alterado**: a Bacon continua intocada e
  cada loja importada tem seu próprio cardápio. Categorias novas do CSV
  (ex.: Pizzas) aparecem como grupos no PDV, no PDV Clássico e no
  cardápio público.
- No Admin Master a importação também grava no Firestore quando
  configurado. Para lojas que já estão no ar (ex.: a Loja Modelo
  `loja-modelo`, criada no PDV), prefira importar no PDV → Admin da
  Loja, que grava na loja certa.

## O que vem neste projeto

| Arquivo / pasta | O que é |
|---|---|
| `index.html` | PDV da equipe — **exige login da loja**. PDV (balcão/mesa/delivery), Mesas, Cozinha, Caixa, Garçons, Integrador, Admin da Loja (Admin Master só com login Master) |
| `admin.html` | **Admin Master — login Master obrigatório** (Firebase Auth ou PIN de teste). Criar lojas e logins, ligar/desligar módulos, integração VaptVupt |
| `js/auth.js` | Login da loja, login Master, sessão em `sessionStorage`, status de segredos (só flags) |
| `js/master-pin.js` | PIN Master de teste — **vazio no repositório**. Preencha só localmente para testar; nunca commite um PIN real |
| `cardapio.html` | Cardápio digital público do cliente — `cardapio.html?loja=bacondelivery` (ou `/cardapio/bacondelivery`) |
| `entregador.html` | App do entregador: login telefone + PIN, aceitar/recusar, confirmar com código |
| `js/menu.js` | Cardápio real da Bacon Delivery: **89 itens, 9 categorias, preços do WhatsMenu** — cada produto tem `imagem` (foto) e `img` (fallback) |
| `js/tema.js` | Cor da loja → tons por módulo + fotos do cardápio (`gerarTema`, `aplicarTema`, `resolverImagemProduto`, `cardapioDaLoja`) |
| `js/core.js` | Regras puras: frete, repasse, taxa do app, caixa, comissão, leitura de pedido colado, links do VaptVupt, `modoIntegrador` (interno / nova aba) e importação de cardápio por CSV (`parseMenuCSV`, `aplicarImportacaoCardapio`) |
| `js/demo.js` | Banco DEMO em `localStorage` (quando o Firebase ainda não está configurado) |
| `firebase-config.js` | **PLACEHOLDERS apenas** — preencha com os dados do seu projeto Firebase |
| `api/ifood-polling.js` | Função serverless do iFood (placeholder com TODO) — `GET /api/ifood-polling?loja=ID` |
| `api/whatsapp-webhook.js` | Função serverless do webhook WhatsApp/Evolution + Gemini (placeholder) |
| `vercel.json` | Config do Vercel: rotas `/loja/:slug` → PDV (login da loja), `/cardapio/:slug` → cardápio público, `/entregador/:slug` → entregador, `/admin` → Admin Master, `/api/*` → funções |
| `assets/` | Imagens placeholder locais em SVG (burguer, dog, batata, bebida, combo, espetinho, jantinha, logo), `pedepronto-icon.webp` (ícone geral do app, padrão das lojas sem ícone próprio) e `modelo-cardapio.csv` (modelo de importação de cardápio) — troque pelas fotos reais dos pratos quando tiver |
| `package.json` | Scripts de teste (`npm test`) |

## Fotos do cardápio — como trocar as fotos dos pratos

Hoje o cardápio usa 8 placeholders em SVG em `assets/` (burguer, dog, batata,
bebida, combo, espetinho, jantinha, logo). Eles continuam como fallback: se um
produto ficar sem foto, aparece o desenho da categoria dele.

**Jeito 1 — trocar o arquivo (recomendado para loja real):**
1. Coloque a foto real em `assets/` com o **mesmo nome** do placeholder
   (ex.: a foto do hambúrguer como `assets/burguer.jpg` — apague o SVG ou
   mude o campo `imagem` do produto para o nome novo).
2. Ou, no Admin da Loja → **Cardápio — fotos dos produtos**, escolha o produto
   e escreva só o nome do arquivo no campo de imagem (ex.: `bacon.jpg` — o
   sistema procura em `assets/`).
3. Commit + deploy no Vercel. A foto aparece no PDV e no cardápio público.

**Jeito 2 — colar a URL da foto:**
No mesmo formulário, cole a URL completa (`https://...`) no campo de imagem.
Vale para foto já hospedada (site, Drive público, etc.).

**Jeito 3 — enviar a foto do aparelho (só para teste):**
No formulário, use **"enviar foto do aparelho"**. A foto fica salva como
data URL no documento da loja (Firestore/modo DEMO). Funciona, mas foto
grande (acima de ~300 KB) deixa o documento pesado — o formulário avisa.
Para loja real, prefira o Jeito 1.

**Onde a foto aparece:** nos cartões do PDV (`index.html`) e no cardápio
digital público (`cardapio.html`), com fallback automático para o placeholder
se a foto não carregar.

## Cor da loja — um tom por módulo

Cada loja tem uma `corTema` (a cor que já existia no modelo VaptVupt). A
Bacon Delivery mantém a cor atual, rosa `#e11d48`.

**Como definir/trocar a cor:**
- **Admin Master** (`/admin.html`): ao criar a loja, escolha a cor no seletor
  (ou digite o hex, ex.: `#16a34a`); na lista de lojas, troque a cor de cada
  loja pelo seletor ao lado do nome.
- **Admin da Loja** (aba no PDV): campo **Cor da loja**, com seletor + hex e
  uma prévia dos 4 tons. Salve com o botão **Salvar** da aba.
- A cor fica salva no documento da loja (Firestore / modo DEMO) e é aplicada
  ao abrir a loja (`?loja=slug`) em todas as páginas: PDV, cardápio público,
  app do entregador e Admin Master.

**Os 4 tons (derivados da cor da loja, em `js/tema.js`):**

| Tom | Como é feito | Onde é usado |
|---|---|---|
| Módulo 1 — `--cor-modulo-1` | a cor base, mais forte | PDV, Admin Master, cabeçalho do cardápio |
| Módulo 2 — `--cor-modulo-2` | base + 35% branco (mais fraco) | Mesas / Garçom, Garçons e comissões, Admin da Loja, app do entregador |
| Módulo 3 — `--cor-modulo-3` | base + 65% branco (ainda mais fraco) | Cozinha, Integrador VaptVupt |
| Módulo 4 — `--cor-modulo-4` | base + 88% branco (quase branco) | Caixa / Loja |

Exemplo do André: loja verde (`#16a34a`) → PDV verde forte, Mesas verde
fraco, Cozinha verde mais fraco, Caixa verde quase branco. O texto sobre cada
tom é escolhido automaticamente (claro sobre tom forte, escuro sobre tom pálido).

## Integrador VaptVupt — interno OU nova aba (escolha por loja)

O modo do integrador é uma escolha **por loja**, feita pelo Admin Master na
contratação — e pode ser trocada depois, no Admin Master ou no Admin da Loja.
O campo é `modoIntegrador` no documento da loja (`"nova aba"` ou `"interno"`).

- **Nova aba (padrão):** no módulo **Integrador VaptVupt** há um botão grande
  **"Abrir VaptVupt ↗"** que abre `https://vaptvupt-six.vercel.app/` em
  **nova aba**, já com a loja: `?loja=ID_DA_LOJA` — o ID configurado no Admin
  Master (`vaptvuptLojaId`), ou o ID da loja quando não há ID configurado.
  Lá dentro ficam o painel da loja, a importação por WhatsApp/WhatsDelivery,
  o iFood e os entregadores do VaptVupt.
- **Interno:** o VaptVupt vira um módulo **embutido no PDV** — a importação
  colando o texto do pedido (WhatsApp / WhatsDelivery / Anota Aí) e o botão
  de sincronizar o iFood ficam dentro da aba Integrador, sem sair do
  PedePronto. O botão “Abrir VaptVupt” some nesse modo.

**A importação colando o texto funciona nos dois modos** — é o fallback
dentro do PDV. O que muda é só onde fica o painel completo do VaptVupt.

**Entregadores:** os entregadores usam o **app/APK do VaptVupt**. No app do
entregador e no Admin da Loja há um botão **"Abrir app do entregador
(VaptVupt) ↗"** que abre
`https://vaptvupt-six.vercel.app/entregador.html?loja=ID_DA_LOJA` em nova
aba, com o mesmo login (telefone + PIN). A página do entregador do PedePronto
continua funcionando igual, para teste.

**Como escolher o modo:** Admin Master (`/admin.html`) → cartão
“Integração VaptVupt” ou na lista de lojas, campo **Modo do Integrador**;
ou no PDV, Admin da Loja → **Modo do Integrador VaptVupt**. Salve e a aba
Integrador muda na hora (sem redeploy).

### Vender o VaptVupt separadamente (avulso) — não interfere no PedePronto

Sim: o VaptVupt continua sendo vendido sozinho, **como era antes**,
integrador + entregador, sem o PedePronto — e isso **não interfere** em nada
no PedePronto.

- **Produto avulso:** VaptVupt em
  `https://vaptvupt-six.vercel.app/` — repositório
  `https://github.com/escrittor-cloud/Vapt-vupt` — com o **projeto Firebase
  próprio dele** e as coleções dele (`lojas`, `pedidos`, `entregadores`,
  `pagamentos_entregadores`). Ele continua funcionando sozinho, com o
  próprio deploy dele no Vercel.
- **PedePronto:** só **aponta** para o VaptVupt (link com `?loja=ID`) e/ou
  importa pedidos dele colando o texto. Não mexe no banco, no deploy nem nas
  credenciais do VaptVupt, e o VaptVupt não mexe no banco do PedePronto.
- **Combinações possíveis na contratação (Admin Master):**
  - só o **VaptVupt** (integrador + entregador) — sem PedePronto;
  - só o **PedePronto** (PDV, mesa, caixa, cardápio) — sem VaptVupt;
  - **os dois juntos** — PedePronto + VaptVupt, com o integrador em nova aba
    ou interno, e o entregador direto ou via integrador.
- **Link avulso por loja:** no Admin Master, em “Links de cada loja”, o
  link `https://vaptvupt-six.vercel.app/?loja=ID_DA_LOJA` é o link para
  vender/entregar o VaptVupt sozinho. É o mesmo link que o botão “Abrir
  VaptVupt” usa quando o modo é “nova aba” — vender avulso é só passar esse
  link, sem ligar o PedePronto para aquela loja.

## Fluxos

- **Balcão:** caixa atende sozinho, pedido vai para a cozinha.
- **Mesa:** garçom lança, pedido vai para caixa e cozinha. Comissão % do garçom calculada sobre as vendas finalizadas do dia.
- **Delivery / cardápio digital:** cliente pede no link público, entra no caixa, vai para a cozinha, depois para o integrador/entregador. Pode ir direto para o entregador.
- **Aprovação:** o Admin da Loja liga/desliga "exigir aprovação no caixa". Ligado = pedido fica `aguardando_aprovacao`; desligado = imprime direto no caixa e na cozinha.
- **Outras plataformas (iFood, WhatsDelivery, Anota Aí):** entram pelo Integrador (colar texto ou polling do iFood), voltam ao PDV aguardando finalização e vão para o motoboy. Com o integrador em modo **"nova aba"**, entram pelo VaptVupt em outra aba; em modo **"interno"**, entram colando o texto dentro do PDV.
- **Entregador direto (sem integrador):** escolha do Admin Master na contratação — com o módulo Integrador desligado e o Entregador ligado, o pedido pronto vai direto para o entregador VaptVupt (`disponivel` → aceitar → `em_rota` → `entregue`), sem passar pelo integrador. Vender o VaptVupt avulso (só integrador + entregador) não interfere no PedePronto — ver “Vender o VaptVupt separadamente” acima.
- **Entregador:** `disponivel` → `aguardando_aceite` → `em_rota` → `entregue` (com código de confirmação do cliente). Repasse calculado por frete (por km ou faixas) e regra integral/fixo/porcentagem.
- **Caixa:** abertura com fundo de troco, sangria, suprimento, despesa, esperado na gaveta = fundo + vendas em dinheiro + suprimentos − sangrias − despesas, fechamento com contado × esperado (sobra/falta) e histórico.

## Coleções no Firestore (mesmas do VaptVupt)

- `lojas` — nome, slug, usuarioLogin, senhaLogin, icone, ifoodMerchantId, appTipoCobranca, appValorCobranca, appDiaVencimento, permiteCadastroMotoboy, appSaldoAcumulado, modeloFrete, taxaBase, valorKm, tipoRepasse, valorRepasse, exigeAprovacaoCaixa, modulos, garcons, mesas, corTema, vaptvuptLojaId, modoIntegrador ("nova aba" ou "interno")
- `pedidos` — origem (balcao/mesa/delivery/cardapio/whatsapp/whatsdelivery/anotaai/ifood/manual), cliente, clienteTelefone, endereco, distanciaKm, valorPedido, taxa, valorMotoboy, comissaoApp, itens (cada item com `obs` — observação, ex.: "sem tomate"), status (aguardando_aprovacao, na_cozinha, pronto, disponivel, aguardando_aceite, em_rota, entregue, cancelado), codigoConfirmacao, codigoExterno (código da plataforma de origem — iFood/WhatsDelivery/catálogo), origemPlataforma, formaPagamento (dinheiro, cartão, Pix, carnê, boleto), valorRecebido, troco, mesa, garcomId, motoboyId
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


### 2b. Criar o login Master (Firebase Auth) — obrigatório antes de lojas reais
1. No console do Firebase, projeto `pedeprontopdv`: **Build > Authentication >
   Sign-in method** → ative **E-mail/senha**.
2. **Authentication > Users > Adicionar usuário** → crie o seu e-mail + senha
   de Master. É com ele que você entra em `/admin.html`.
3. Guarde essa senha fora do repositório. Ela nunca vai para o código.

**PIN Master de teste (só para testar, sem Auth):**
1. Edite `js/master-pin.js` **na sua máquina** e coloque um PIN, ex.: `123456`.
2. **Não faça commit** desse valor — o arquivo está no `.gitignore`.
3. Entre em `/admin.html` com o PIN. Antes de qualquer loja real, apague o PIN
   e passe a usar só o Firebase Auth.

### 2c. Criar / trocar o login da loja
- **Loja nova:** no Admin Master (`/admin.html`), preencha nome, slug,
  **usuário de login** e **senha de login** da loja. Sem senha, ninguém entra
  no PDV dela.
- **Loja já criada — editar nome, usuário, senha e ícone:** no Admin
  Master, em "Lojas cadastradas", cada loja tem os campos de edição e o
  botão **"Salvar nome, usuário, senha e ícone"**. A senha nova só troca
  se você digitar uma (em branco, mantém a atual). Também dá para trocar
  o ícone da loja no Admin da Loja (aba no PDV).
- **Bacon Delivery (teste):** usuário `bacondelivery` / senha `123456`.
  **Troque essa senha no Admin Master antes de usar em loja real.**
- **Loja Modelo (treino):** usuário `loja_modelo` / senha `123456` (teste).
  Use-a para treinar — a Bacon fica intocada. Ver seção "Loja Modelo" acima.
- A equipe da loja entra em `/loja/bacondelivery` com esse usuário + senha.
  A sessão dura só até fechar a aba (sessionStorage) e o botão **Sair** limpa.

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
Links por loja (sem nada fixo no código) — **quem recebe cada um**:
| Link | Quem recebe | Login |
|---|---|---|
| PDV da loja: `https://SEU-DOMINIO/loja/bacondelivery` | Só a equipe da loja | Sim — usuário + senha da loja |
| Cardápio público: `https://SEU-DOMINIO/cardapio.html?loja=bacondelivery` (ou `/cardapio/bacondelivery`) | Clientes — pode divulgar | Não |
| Entregador: `https://SEU-DOMINIO/entregador/bacondelivery` | Só os motoboys da loja | Sim — telefone + PIN |
| Admin Master: `https://SEU-DOMINIO/admin.html` | **Só você** — nunca divulgue | Sim — Firebase Auth (ou PIN de teste) |

### 5. Variáveis de ambiente no Vercel (só quando for ligar as integrações)
Em **Project > Settings > Environment Variables**, adicione:
- `FIREBASE_SERVICE_ACCOUNT` — JSON completo da chave de conta de serviço do Firebase (Configurações do projeto > Contas de serviço > Gerar nova chave privada). **Só no Vercel, nunca no código.**
- `GEMINI_API_KEY` — chave gratuita do Google AI Studio, para ler pedidos colados do WhatsApp/WhatsDelivery.
- `IFOOD_CLIENT_ID` e `IFOOD_CLIENT_SECRET` — Portal do Desenvolvedor iFood (opcional).
Depois de adicionar, faça **Redeploy**. Sem essas variáveis, as funções `/api/*` respondem 501 explicando o que falta — o PDV continua funcionando com importação manual.

### 6. Testar em 1–2 lojas
1. Abra o PDV e entre com o login da loja **Bacon Delivery** (usuário `bacondelivery` / senha de teste `123456` — troque antes de loja real) ou com o login Master em `/admin.html` para criar/confirir a loja.
2. Faça um pedido de balcão, um de mesa com garçom e um delivery pelo cardápio.
3. Confira a cozinha, o caixa (abrir → sangria → fechar) e o entregador (login de teste no modo DEMO: telefone `(48) 99999-0001`, PIN `1234`).
4. Só depois, preencha o iFood Merchant ID da loja no Admin Master e teste o polling.

## Trocar de hospedagem ou domínio depois

Sim — sem mexer na estrutura:
- **Domínio:** o domínio é só um endereço apontando para a hospedagem. No Vercel: **Settings > Domains > Add**. Para um domínio próprio, aponte o DNS para o Vercel (o painel mostra os registros). Para sair do Vercel, aponte o DNS para a nova hospedagem.
- **Hospedagem:** o projeto é HTML estático + funções serverless. Para mudar, suba a mesma pasta na nova hospedagem (Netlify, Cloudflare Pages, etc.) e recrie as variáveis de ambiente e as funções `/api/*` no formato da nova plataforma.
- **Dados:** ficam no Firebase, que é independente da hospedagem. Trocar de host ou domínio **não apaga lojas, pedidos nem entregadores**.
- **Links das lojas:** usam `?loja=slug` / `/loja/slug` (PDV) e `/cardapio/slug` (cardápio), sem domínio fixo — continuam valendo no novo endereço.

## Limitações conhecidas

- **Modo DEMO:** sem Firebase, os dados ficam só no navegador/aba (localStorage). Caixa, cozinha e entregador só sincronizam no mesmo aparelho.
- **iFood / Gemini:** as funções em `api/` são placeholders com TODOs. O polling real do iFood e a leitura por IA do WhatsApp precisam das credenciais acima e da implementação do OAuth/eventos (o esqueleto e os comentários já indicam os passos, espelhando o VaptVupt).
- **Impressão:** usa `window.print()` (impressora do navegador). Impressora térmica dedicada (ESC/POS) precisa de um driver/serviço local — fora do escopo desta versão.
- **Login/senhas (corrigido 08/12/2026):** o PDV agora exige login da loja e o
  Admin Master exige login Master (Firebase Auth ou PIN de teste). **Limite
  restante:** a senha da loja fica guardada no documento da loja (como no
  VaptVupt) e as regras do Firestore em modo de teste permitem leitura/escrita
  livre — ou seja, o portão é na tela, não no banco. Antes de lojas reais:
  (1) crie o usuário Master no Firebase Auth, (2) troque a senha de teste da
  loja (`bacondelivery` / `123456`), (3) restrinja as regras do Firestore com
  autenticação. Sem isso, quem souber mexer no Firestore ainda pode ler os
  dados — por isso o modo de teste vale só para testar.
- **Fotos:** as imagens em `assets/` são placeholders em SVG. Cada produto tem
  o campo `imagem` (ver "Fotos do cardápio" acima). Foto enviada pelo
  formulário fica como data URL — acima de ~300 KB, prefira arquivo em
  `assets/`. Produto novo criado só no Admin da Loja com categoria que não
  existe no cardápio base aparece no PDV, mas não no cardápio público (que
  lista as 9 categorias do MENU).
- **Cor da loja:** a cor é aplicada por variáveis CSS (`--cor-modulo-1` a
  `--cor-modulo-4`) em todas as páginas. Se a cor for inválida, volta para a
  padrão `#e11d48` (rosa da Bacon).
