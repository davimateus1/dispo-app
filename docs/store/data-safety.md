# Play Console — Segurança dos dados (Dispo 2.0)

Respostas para **Play Console > Conteúdo do app > Segurança dos dados**, conferidas contra o código
(`services/firestore.ts`, `services/ai.ts`, `config/monitoring.ts`, `services/auth.ts`).

## Visão geral

| Pergunta | Resposta |
|---|---|
| O app coleta ou compartilha algum tipo de dado obrigatório? | **Sim** |
| Todos os dados são criptografados em trânsito? | **Sim** (Firebase e Sentry só usam HTTPS/TLS) |
| O usuário pode pedir a exclusão dos dados? | **Sim** — no app (Perfil > Excluir conta) e pela URL abaixo |
| Compartilha dados com terceiros? | **Não** — Firebase/Google (incluindo Gemini), RevenueCat e Sentry são *prestadores de serviço* agindo em nome do app, o que a Play não conta como compartilhamento |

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
| Informações e desempenho do app | **Registros de falhas** | Relatórios do Sentry | Análise (estabilidade) |
| Informações e desempenho do app | **Diagnóstico** | Desempenho/erros do Sentry | Análise (estabilidade) |

Notas:
- **Sentry** só entra se `EXPO_PUBLIC_SENTRY_DSN` estiver configurada no build. Sem DSN, remova as duas
  últimas linhas. Ele roda com `sendDefaultPii: false` (sem IP, sem e-mail).
- **Coach de IA (Gemini via Firebase AI Logic):** recebe apenas notas, datas, períodos, comentários e
  hábitos — **nunca nome ou e-mail**. É processamento por prestador de serviço (Google), não compartilhamento.
- **Não coletados:** localização, contatos, fotos, arquivos, identificadores de publicidade, dados
  financeiros, histórico de navegação. Lembretes são notificações **locais**.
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
