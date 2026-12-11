# Dispo 2.0 — Roadmap

> Objetivo da 2.0: transformar o Dispo de um "registrador de energia" em um **coach de rotina guiado por dados**, que a pessoa abre todo dia porque aprende algo sobre si mesma, e criar uma fonte de receita sustentável sem comprometer a confiança do usuário.

Legenda de prioridade: **P0** = bloqueia o lançamento · **P1** = núcleo da 2.0 · **P2** = pós-lançamento.
Esforço estimado: **P** (até 2 dias) · **M** (até 1 semana) · **G** (mais de 1 semana).

---

## ✅ Já entregue nesta branch (base da 2.0)

- **Plataforma:** Expo SDK 54 → 58 (React Native 0.88, React 19.3), TypeScript 6, dependências mortas removidas.
- **Segurança e dados:**
  - chave do Gemini fora do APK (Firebase AI Logic);
  - regras do Firestore versionadas;
  - check-in offline com reenvio;
  - cache local separado por usuário.
- **IA:**
  - padrões calculados no próprio app (hábito × energia, dia da semana, período);
  - coach que interpreta esses números e gera um plano para amanhã.
- **LGPD:**
  - termos e política reescritos (IA, base legal, aviso de saúde);
  - registro do aceite com versão e data.
- **Identidade "Aurora":** paleta nova, claro/escuro automático, ícones, splash e avatares novos.
- **Componentes:** cards, gavetas, diálogos próprios no lugar dos alertas nativos, toasts, esqueletos de carregamento e barra de navegação flutuante.
- **Ofensiva:** 7 níveis com chama animada, trilha de conquistas e progresso até o próximo nível.
- **Bugs corrigidos:**
  - média diária errada (dividia sempre por 3);
  - datas deslocadas por fuso horário;
  - textos fixos em português;
  - busca duplicada no Firestore;
  - "Limpar dados" deslogando o usuário.

---

## P0 — Antes de publicar a 2.0

Status: ✅ código pronto · 🔑 depende de chave/login seu (passo a passo em `docs/RELEASE.md`) · ⏳ no fim, antes do merge

| # | Item | Por quê | Esforço |
|---|------|---------|---------|
| ✅🔑 1 | **Revogar a chave antiga do Gemini** e ativar Firebase AI Logic + **App Check** (Play Integrity / App Attest) | A chave antiga está embutida no APK publicado; sem App Check, qualquer um pode gastar a cota | P |
| 🔑 2 | **Publicar `firestore.rules`** e revisar as regras atuais no console | Garantir que cada usuário só acesse os próprios dados | P |
| ✅🔑 3 | **Login com Google** (Firebase Auth) e **Sign in with Apple** no iOS | Reduz o atrito no cadastro; a Apple exige o login dela quando há login social | M |
| ✅ 4 | **"Esqueci minha senha"** (`sendPasswordResetEmail`) | O texto existe, mas a função não; hoje a pessoa fica sem acesso à conta | P |
| ✅ 5 | **Exportar meus dados** (JSON/CSV) | Direito de portabilidade da LGPD, já prometido nos termos | P |
| 🔑 6 | **Development build (EAS)** e testes em aparelhos reais Android e iOS | Splash nativa, ícones e notificações completas não funcionam no Expo Go | M |
| ✅🔑 7 | **Monitoramento de erros** (Sentry ou Crashlytics) | Hoje não sabemos quando o app quebra na mão do usuário (exige atualizar a política) | P |
| ✅🔑 8 | **Política de privacidade em URL pública** e formulário de Data Safety atualizado (inclui o processamento por IA) | Exigência da Play Store e da App Store | P |
| ✅ 9 | **Nova página na loja:** screenshots, feature graphic, descrição com foco no coach | A primeira impressão define a instalação | P |
| ✅ 10 | **Testes automatizados mínimos** (padrões, ofensiva, médias) | Evitar regressões nos cálculos que a IA usa | P |
| ⏳ 11 | **Excluir a conta de teste** criada durante o desenvolvimento | Higiene da base de produção | P |
| ✅ 12 | **Tour guiado no primeiro uso** (spotlight nos elementos principais), repetível em Perfil > Tour do app | Ensina o fluxo central em segundos e aumenta a ativação | P |

---

## P1 — O núcleo da 2.0 ("da água para o vinho")

Status: ✅ pronto · ✅🔑 pronto, liga com as chaves (`docs/RELEASE.md`) · 🔧 exige build nativo (próximo passo)

### Coach de IA
- ✅ **Chat com o coach** (M): conversa sobre a própria rotina ("por que minhas tardes são ruins?"), sempre com base nos dados do usuário e nos números calculados pelo app.
- ✅ **Relatório semanal** (P): todo domingo, uma notificação com o resumo da semana e uma meta para a próxima.
- ✅ **Objetivo no onboarding** (P): a pessoa escolhe o foco (sono, foco, ansiedade, treino) e o coach personaliza a linguagem e as sugestões.

### Dados que explicam a energia
- ➡️ **2.1 (ver seção abaixo) — Integração com Health Connect (Android) e Apple Health (iOS)** (G): fica para depois do lançamento porque exige a declaração de dados de saúde na Play Console (análise da Google), termos e Data Safety novos. sono, passos e frequência cardíaca, para o coach poder dizer "nas noites com mais de 7h de sono, sua manhã rende 1,8 ponto a mais". É o maior diferencial competitivo da 2.0.
- ✅ **Hábitos personalizados** (M): criar hábitos próprios além dos 4 fixos e ver o impacto de cada um na energia.

### Engajamento
- ✅ **Widget na tela inicial** (M), Android: check-in em um toque e a ofensiva visível sem abrir o app.
- ✅ **Lembretes inteligentes** (M): aprender o horário em que a pessoa costuma registrar e lembrar nesse horário, e não em um horário fixo.
- ✅ **Proteção de ofensiva** (P): "congelar" um dia sem perder a sequência (benefício do premium).
- ✅ **Compartilhar conquistas** (P): imagem bonita com o nível da ofensiva, para crescimento orgânico.
- ✅ **Celebração de marco** (P): animação de tela cheia quando a pessoa sobe de nível (Faísca → Chama → …).

### Monetização — **Dispo+** (freemium)

| | Grátis | Dispo+ |
|---|---|---|
| Check-ins, ofensiva, conquistas | ✅ | ✅ |
| Histórico | Últimos 30 dias | Completo + exportação |
| Dicas e padrões | Dicas locais + 1 relatório da IA por semana | Coach ilimitado + chat |
| Integrações de saúde | — | ✅ |
| Proteção de ofensiva | — | 1 por semana |
| Temas e avatares exclusivos, widgets avançados | — | ✅ |

- ✅🔑 **Implementação:** RevenueCat (Google Play Billing + App Store), com teste grátis de 7 dias. Esforço M.
- **Preço:** hipótese a validar, R$ 9,90/mês ou R$ 59,90/ano.
- **Anúncios no plano grátis (decidido em 10/12/2026) — Dispo+ remove todos.** Esforço M.
  - **Onde:** um intersticial **depois** de salvar o check-in (na volta para a Home), nunca antes ou durante o registro.
  - **Frequência:** no máximo 1 a cada ~4 h (≈ 1 por período). Anúncio a cada toque derruba a avaliação e a retenção — começar contido e medir.
  - **Primeiros dias sem anúncio:** nada nos 3 primeiros dias de uso, para a pessoa criar o hábito antes.
  - **Somente anúncios não personalizados** (sem segmentação por perfil): dados de bem-estar são sensíveis pela LGPD; também evita o consentimento de rastreamento no iOS.
  - **Dispo+:** entra na tabela do paywall como "Sem anúncios" e vira o argumento mais simples de assinatura.
  - **Antes de ligar:** AdMob (conta + IDs), `react-native-google-mobile-ads`, atualizar termos (seção de publicidade, nova `TERMS_VERSION`), Data Safety (ID de publicidade + "Contém anúncios" na ficha) e política de conteúdo do AdMob para apps de saúde/bem-estar.
  - **Medir:** retenção D7 e nota na loja antes × depois; se caírem, trocar por anúncio **recompensado** opcional ("assista e ganhe um relatório extra do coach").
---

## 2.1 — Próxima versão

- **Dados do relógio no Dispo+** (Health Connect no Android, Apple Health no iOS): sono, passos, frequência cardíaca e VFC cruzados com a disposição. O coach passa a dizer "nas noites com mais de 7h de sono, sua manhã rende 1,8 ponto a mais". Pega dados de qualquer relógio que sincroniza com o celular (Galaxy Watch, Pixel Watch, Mi Band, Garmin via app). Exige: formulário de permissões de saúde na Play Console, termos e Data Safety atualizados, build novo.
- **Mascote e chamas novas** (artes em `design/mascot/`, originais fora do git):
  - `flames/` substitui as chamas desenhadas em código, uma por nível da ofensiva (out → legend), mantendo os efeitos animados por cima.
  - `poses/` por contexto: `wave` no onboarding, `sleep`/`celebrate-sun` nos lembretes de noite/manhã, `tired-coffee` e `charged` para energia baixa/alta, `party`/`medal` na celebração e conquistas, `thinking` no coach carregando e estados vazios, `run`/`water`/`meditate`/`work` nos hábitos, `fire` na ofensiva, `coach` no chat.
  - Widget com o mascote mudando conforme o dia (energia de hoje / períodos feitos).
  - Evitar `doctor`: o Dispo não é app médico e a Play é rígida com isso em apps de saúde.
  - Exportar em WebP 512px (cada original tem ~8 MB) antes de entrar em `assets/`.
- **App Check** ligado no build (Play Integrity), monitorar antes de aplicar.

## P2 — Depois do lançamento

- **Analytics de produto com consentimento** (PostHog ou Firebase Analytics) e testes A/B do paywall. Exige atualizar os termos.
- **Desafios com amigos:** ofensiva em grupo, desafios semanais.
- **Relógio:** Wear OS e Apple Watch, com check-in pelo pulso.
- **Painel web** com o histórico completo.
- **Acessibilidade:** auditoria completa (leitores de tela, fonte grande) e novos idiomas.

---

## Como vamos medir se a 2.0 deu certo

| Métrica | Por que importa |
|---|---|
| Retenção D1 / D7 / D30 | Se o app virou hábito |
| % de dias com os 3 check-ins | Qualidade dos dados para a IA |
| Uso do coach (relatórios abertos, mensagens) | Se o diferencial é percebido |
| Conversão para o Dispo+ e churn | Sustentabilidade financeira |
| Nota na loja e taxa de crash | Qualidade percebida |

---

## Ordem sugerida

1. **Sprint 1 (P0):** itens 1–5, 11 e 12, com o login com Google entre eles.
2. **Sprint 2 (P0):** itens 6–10, para chegar a um build publicável.
3. **Sprint 3:** Dispo+ (RevenueCat e paywall), proteção de ofensiva, celebração de marco.
4. **Sprint 4:** chat com o coach e relatório semanal.
5. **Sprint 5:** widget ✅. Health Connect / Apple Health → **2.1**.
6. **Lançamento da 2.0**, com P2 conforme as métricas.
