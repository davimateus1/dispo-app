# Play Console — Segurança dos dados (Dispo 2.0)

Respostas para **Play Console > Conteúdo do app > Segurança dos dados**, conferidas contra o código
(`services/firestore.ts`, `services/ai.ts`, `services/telemetry.ts`, `services/auth.ts`). Atualizado para a **2.0.1** (Analytics + Crashlytics).

## Visão geral

| Pergunta | Resposta |
|---|---|
| O app coleta ou compartilha algum tipo de dado obrigatório? | **Sim** |
| Todos os dados são criptografados em trânsito? | **Sim** (Firebase só usa HTTPS/TLS) |
| O usuário pode pedir a exclusão dos dados? | **Sim** — no app (Perfil > Excluir conta) e pela URL abaixo |
| Compartilha dados com terceiros? | **Não** — Firebase/Google (incluindo Gemini, Analytics e Crashlytics) e RevenueCat são *prestadores de serviço* agindo em nome do app, o que a Play não conta como compartilhamento |

- **URL da política de privacidade:** `https://dispo-app-e25d2.web.app/privacy`
- **URL de exclusão da conta:** `https://dispo-app-e25d2.web.app/delete-account`

(As URLs funcionam depois do `yarn deploy:firebase`, ver `docs/RELEASE.md`.)

## Tipos de dados coletados

Todos: **coletados**, **não compartilhados**, **não processados de forma efêmera** (ficam salvos),
**obrigatórios** salvo indicação.

| Categoria Play | Tipo | O que é no Dispo | Finalidade |
|---|---|---|---|
| Informações pessoais | **Nome** | Nome de exibição do perfil (ou o nome do Google/Apple) | Funcionalidade do app, Gerenciamento da conta |
| Informações pessoais | **Endereço de e-mail** | Login (e-mail/senha, Google ou Apple) | Gerenciamento da conta |
| Saúde e fitness | **Informações de saúde** | Notas de disposição/energia (0–10) por período e hábitos diários (água, alimentação, movimento, foco) | Funcionalidade do app, Personalização (coach de IA) |
| Atividade no app | **Outro conteúdo gerado pelo usuário** | Comentário opcional no check-in e mensagens do chat com o coach | Funcionalidade do app, Personalização — **opcional** |
| Informações financeiras | **Histórico de compras** | Status e compras da assinatura Dispo+ (via RevenueCat; nenhum dado de cartão) | Funcionalidade do app, Gerenciamento da conta |
| Atividade no app | **Interações com o app** | Telas abertas e ações (salvar check-in, abrir coach, paywall), sem conteúdo | Análise — **opcional** (Perfil > Dados de uso anônimos) |
| Informações e desempenho do app | **Registros de falhas** | Crashlytics | Análise — **opcional** |
| Informações e desempenho do app | **Diagnóstico** | Crashlytics (modelo do aparelho, versão do sistema/app) | Análise — **opcional** |
| Dispositivo ou outros IDs | **Identificadores do dispositivo ou outros IDs** | ID de instalação do Firebase Analytics (não é o ID de publicidade) | Análise — **opcional** |

Notas:
- **Analytics/Crashlytics** (2.0.1): nunca recebem notas de energia, anotações, textos do chat, nome ou
  e-mail; o **ID de publicidade é bloqueado** no build (`AD_ID` removido do manifesto) e os sinais de anúncio
  ficam desligados (`firebase.json`). O usuário desliga em Perfil > Dados de uso anônimos, por isso "opcional".
- **ID de publicidade** (Conteúdo do app > ID de publicidade): continua **Não**.
- **Coach de IA (Gemini via Firebase AI Logic):** recebe apenas notas, datas, períodos, comentários e
  hábitos — **nunca nome ou e-mail**. É processamento por prestador de serviço (Google), não compartilhamento.
- **Não coletados:** localização, contatos, fotos, arquivos, identificadores de publicidade e histórico de navegação. Lembretes são notificações **locais**.
- **App Check** (Play Integrity) atesta o app, não o usuário — não é dado do usuário a declarar.
- O avatar é escolhido de uma galeria interna (nenhuma foto é enviada).

## Práticas de segurança

- Dados criptografados em trânsito: **Sim**
- Forma de solicitar exclusão: **Sim** (no app + URL)
- Revisão independente de segurança (MASA): **Não**
- Compromisso com a Política de Famílias: **Não se aplica** (público-alvo 13+; não é voltado a crianças)

## Outras declarações do Play Console

| Seção | Resposta |
|---|---|
| Anúncios | Não contém anúncios |
| Acesso ao app | Requer login → fornecer uma conta de teste para a revisão da Google (crie uma só para isso) |
| Público-alvo | 13+ (ou 18+, se preferir evitar exigências para adolescentes) |
| Apps de saúde (declaração de saúde) | Marcar **"Bem-estar / acompanhamento de hábitos"**; não é app médico nem dispositivo médico |
| Classificação de conteúdo | Questionário IARC: sem violência, sem conteúdo sensível → Livre |
| Recursos de IA generativa | **Sim**: texto gerado por IA (coach). As respostas dependem dos dados do próprio usuário, sem conteúdo gerado por outros usuários |
