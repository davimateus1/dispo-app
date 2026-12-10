# Lançar o Dispo 2.0 — o que falta fazer (só você pode)

O código está pronto. Faltam contas, chaves e cliques em consoles. Siga na ordem; cada passo diz
**onde** clicar e **o que** devolver para o app. Projeto Firebase: `dispo-app-e25d2`.
Pacote Android / bundle iOS: `com.disposoapp.official`.

## 1. Segurança primeiro

- [x] Clientes OAuth antigos (Android/iOS/Web) apagados do projeto `dispo-app-483912` — travavam o SHA-1.
- [ ] **No dia em que a 2.0 for publicada:** apagar a **"Gemini Dispo API Key"** no projeto
      `dispo-app-483912` (Google Cloud > Credenciais). Ela está dentro do APK 1.0.1; apagar antes
      desliga as dicas de IA de quem ainda está na 1.0.1. A 2.0 não usa chave (Firebase AI Logic).

## 2. Firebase Console

- [x] **AI Logic:** Build > AI Logic > *Get started* > **Gemini Developer API** — funciona no plano
      gratuito (Spark). **Decisão antes de publicar:** no Spark o Google pode usar os prompts (notas e
      comentários) para melhorar os produtos dele → ou migre para o **Blaze** com alerta de orçamento
      (custo perto de zero; prompts não usados para treino), ou ajuste os termos para dizer isso.
- [x] **Authentication > Sign-in method:** Google ativo. Falta **Apple** (só ao publicar no iOS).
- [ ] **Configurações do projeto > Seus apps:**
  - [x] App Android `com.disposoapp.official` registrado; `google-services.json` na raiz e no EAS.
  - App iOS `com.disposoapp.official` → baixe `GoogleService-Info.plist` para a raiz.
  - Ambos ficam fora do git (já estão no `.gitignore`).
- [ ] **Impressões digitais SHA-1/SHA-256 do Android** (sem isso o login com Google falha com `DEVELOPER_ERROR`):
  - [x] SHA-1 e SHA-256 do keystore do EAS cadastrados (builds de desenvolvimento/preview);
  - [ ] **Antes da produção:** Play Console > Integridade do app > Assinatura de apps → copie o SHA-1/SHA-256
    da **chave de assinatura do app** (a Play reassina o app; sem isso o Google falha só na versão da loja);
  - cole **todas** em Firebase > Configurações do projeto > App Android > *Adicionar impressão digital*;
  - baixe o `google-services.json` de novo depois disso.

- [ ] **Plano Blaze + alerta de orçamento (obrigatório para lançar):** a cota grátis do Gemini é por
      projeto (soma todos os usuários) e acabou só com os testes. Console > Uso e faturamento > Blaze;
      depois Google Cloud > Faturamento > Orçamentos: alerta em US$ 5.

## 3. Publicar regras do Firestore e páginas legais

```sh
# [x] feito em 10/12/2026 (regras equivalentes às que estavam no ar)
npx firebase-tools login          # abre o navegador, entre com a conta dona do projeto
npx firebase-tools use dispo-app-e25d2
yarn deploy:firebase              # regras + https://dispo-app-e25d2.web.app/{privacy,delete-account}
```

Antes de publicar, compare com as regras atuais em Firestore > Regras: as novas (`firestore.rules`)
deixam cada usuário ler/escrever **somente** `users/{seu uid}/**` e negam todo o resto.

## 4. Chaves → `.env` e EAS

Copie `.env.example` para `.env` e preencha. Para os builds, crie as mesmas variáveis no EAS:

```sh
npx eas-cli login
npx eas-cli env:create --environment production --name EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID --value ... --visibility plaintext
npx eas-cli env:create --environment production --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json
# repita para cada variável e para os ambientes development/preview
```

| Variável | Onde pegar |
|---|---|
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google Cloud > Credenciais > "Web client (auto created by Google Service)" — aparece depois de ativar Google no Firebase |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | `CLIENT_ID` dentro do `GoogleService-Info.plist` |
| `GOOGLE_IOS_URL_SCHEME` | `REVERSED_CLIENT_ID` dentro do `GoogleService-Info.plist` |
| `GOOGLE_SERVICES_JSON` / `GOOGLE_SERVICE_INFO_PLIST` | Os arquivos do passo 2 (variáveis do tipo *file* no EAS) |
| `EXPO_PUBLIC_APP_CHECK` | `on` — só depois do passo 5 |
| `EXPO_PUBLIC_APP_CHECK_DEBUG_TOKEN` | Só no ambiente development (passo 5) |
| `EXPO_PUBLIC_SENTRY_DSN`, `SENTRY_ORG`, `SENTRY_PROJECT` | sentry.io > novo projeto React Native (opcional; sem DSN o Sentry fica desligado) |
| `SENTRY_AUTH_TOKEN` | sentry.io > Settings > Auth Tokens — **só como segredo no EAS** (`--visibility secret`) |

## 5. App Check (depois que um build com `google-services.json` rodar)

- [ ] Firebase > App Check > App Android > **Play Integrity** > registrar (usa o SHA-256 do passo 2).
- [ ] App iOS > **App Attest** (ou DeviceCheck) > registrar.
- [ ] Para builds de desenvolvimento: *Gerenciar tokens de depuração* > adicionar um token e colocá-lo em
      `EXPO_PUBLIC_APP_CHECK_DEBUG_TOKEN` (ambiente development).
- [ ] Acompanhe as métricas de App Check por alguns dias; só então clique **Aplicar (Enforce)** em
      Firestore, Authentication e AI Logic. Aplicar antes quebra quem ainda está na versão 1.x.

## 6. Build e teste no aparelho

```sh
yarn build:dev        # APK de desenvolvimento — testar login com Google, App Check e coach
yarn build:preview    # APK igual ao de produção, para teste final
yarn build:prod_android
```

Checklist no aparelho: login com e-mail, Google; check-in; coach de IA responde (relatório e chat); tour na
primeira abertura; exportar dados; excluir conta (com uma conta descartável); lembretes chegam nos horários
escolhidos; **tocar numa notificação abre a tela certa** (lembrete → check-in, resumo semanal → resumo) —
no Expo Go o toque não reabre o app, por isso só dá para validar no build.

## 7. Play Console

- [ ] **Ficha da loja:** textos em `docs/store/listing.md`, imagens em `docs/store/`.
- [ ] **Segurança dos dados:** respostas em `docs/store/data-safety.md`.
- [ ] **Política de privacidade:** `https://dispo-app-e25d2.web.app/privacy`
- [ ] **Exclusão de conta:** `https://dispo-app-e25d2.web.app/delete-account`
- [ ] **Acesso ao app:** crie uma conta de teste só para a revisão da Google e informe e-mail/senha.
- [ ] Subir o `.aab` do `build:prod_android` em *Teste interno* primeiro, depois *Produção*.

## 8. Dispo+ — ligar a assinatura (entra na 2.0)

O código, o paywall, os termos e a política de privacidade já estão prontos. Você só cria o produto na
Play, conecta no RevenueCat e cola **uma chave**. Leva uns 40 minutos na primeira vez.

**O que é o RevenueCat:** um serviço (grátis até US$ 2,5 mil/mês de receita) que conversa com a Google Play
e diz ao app quem é assinante. A cobrança, o cartão e o cancelamento ficam todos com a Google Play.

### 8.1 Play Console — criar a assinatura
> Requisito da Google: o app precisa ter **um build já enviado** (pode ser em *Teste interno*) antes de
> criar produtos. Faça o passo 7 (subir o `.aab`) se ainda não fez.

1. Play Console > Dispo > **Monetizar com o Google Play > Produtos > Assinaturas** > *Criar assinatura*.
2. **ID do produto:** `dispo_plus` · **Nome:** Dispo+.
3. Em *Planos básicos*, crie dois:
   - `mensal` — renovação **mensal**, preço sugerido **R$ 9,90**;
   - `anual` — renovação **anual**, preço sugerido **R$ 59,90**.
   Ative os dois.
4. (Opcional, recomendado) No plano `anual` > *Adicionar oferta* > **Teste sem custo financeiro** de **7 dias**
   para novos clientes. O app mostra "7 dias grátis" **sozinho** quando a oferta existe — e não mostra se não existir.
5. Configurações > **Testes de licença**: adicione o seu e-mail Google (compras de teste não cobram).

### 8.2 Google Cloud — permissão para o RevenueCat ler as compras
Siga o guia oficial do RevenueCat (tem prints): https://www.revenuecat.com/docs/service-credentials/creating-play-service-credentials
Resumo: criar uma *conta de serviço* no projeto do Google Cloud, baixar a chave **JSON** e, na Play Console,
em *Usuários e permissões*, convidar o e-mail da conta de serviço com permissão de **ver dados financeiros e
gerenciar pedidos e assinaturas**. (As permissões levam até 36 h para valer — normal o RevenueCat reclamar antes.)

### 8.3 RevenueCat — conectar
1. Crie a conta em https://app.revenuecat.com e um **projeto** "Dispo".
2. *Apps & providers* > **+ New** > **Google Play Store**:
   - Package name: `com.disposoapp.official`
   - Service account credentials: envie o **JSON** do passo 8.2.
3. *Product catalog* > **Entitlements** > + New: identificador **`plus`** (exatamente assim).
4. *Products* > **Import** os planos `dispo_plus:mensal` e `dispo_plus:anual` e anexe os dois ao entitlement `plus`.
5. *Offerings* > a offering **default** (marcada como *current*) > adicione dois *packages*:
   **Monthly** (`$rc_monthly`) → `dispo_plus:mensal` e **Annual** (`$rc_annual`) → `dispo_plus:anual`.
6. *API keys* > copie a **Public app-specific API key** do app Google Play (começa com **`goog_`**).
   ⚠️ Não use a *Secret key* (`sk_...`) — ela nunca vai no app.

### 8.4 Colar a chave (é aqui que o Dispo+ liga)
```sh
yarn plus:key goog_SUA_CHAVE     # grava no .env e no EAS (dev, preview, produção)
yarn build:preview                # build novo para testar
```
Sem a chave, o app continua 100% liberado e sem paywall — dá para lançar e ligar depois.

### 8.5 Testar antes de publicar
Instale o build de preview com a conta de **teste de licença** e confira: Perfil mostra **"Dispo+"**; o
paywall mostra os preços reais da Play; comprar libera o chat e a proteção; *Restaurar compras* funciona;
*Gerenciar ou cancelar assinatura* abre a Play. Na Play Console > *Pedidos*, as compras de teste aparecem.

### 8.6 Loja
- **Data Safety:** já atualizado em `docs/store/data-safety.md` (histórico de compras).
- Ficha da loja: a Play marca "Contém compras no app" automaticamente quando há produtos ativos.

**O que o Dispo+ libera:** coach diário (grátis: semanal), plano do dia nos lembretes, chat ilimitado
(grátis: 3 perguntas), proteção de ofensiva, até 6 hábitos (grátis: 1) e histórico completo (grátis: 30 dias).
Exportar dados continua grátis (LGPD).

## 9. iOS (quando for publicar na App Store)

- Conta Apple Developer; em Certificates, Identifiers & Profiles ative **Sign In with Apple** no App ID.
- Firebase > Authentication > Apple: preencha Services ID / Team ID / Key só se for usar Apple fora do iOS.
- `npx eas-cli build -p ios --profile production` e `npx eas-cli submit -p ios`.
