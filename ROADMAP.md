# Dispo — Roadmap

> Missão: ser o **coach de rotina guiado por dados** que a pessoa abre todo dia porque aprende algo sobre si mesma, com receita sustentável e sem trair a confiança do usuário.

**Como lemos este roadmap**
- Cada versão tem **um tema** e **uma meta mensurável**. Só passamos para a próxima quando a anterior está estável (crash < 1%, nota ≥ 4,3).
- Ordem pensada para: primeiro **medir**, depois **encantar** (barato e visível), depois **diferenciar** (caro), e só então **monetizar mais** e **expandir**.
- Esforço: **P** até 2 dias · **M** até 1 semana · **G** mais de 1 semana.

| Versão | Tema | Quando (estimativa) | Meta principal |
|---|---|---|---|
| ✅ **2.0** | Coach com IA + Dispo+ | Publicada em 10/12/2026 | Base pronta |
| **2.0.1** | Medir e blindar | +1 a 2 semanas | Ter números confiáveis de retenção e crash |
| **2.1** | Identidade (mascote) | +1 mês | Retenção D7 +10% |
| **2.2** | Saúde conectada (relógio) | +2 a 3 meses | Conversão para Dispo+ ≥ 3% |
| **2.3** | Crescimento e receita | +3 a 4 meses | Usuários vindos de convite ≥ 15% |
| **2.4** | Dispo no iPhone | +4 a 6 meses | Lançar na App Store |
| **3.0** | Dispo em todo lugar | 2027 | Check-in pelo pulso e pela web |

---

## ✅ 2.0 — Coach com IA + Dispo+ (publicada em 10/12/2026)

Visual "Aurora" com tema claro/escuro, coach com IA (relatório, chat e plano nas notificações), resumo semanal, lembretes inteligentes, hábitos personalizados, ofensiva com 7 níveis e celebração compartilhável, widget Android, login com Google, exportação e exclusão de dados (LGPD), tour guiado e Dispo+ via RevenueCat (R$ 9,90/mês, R$ 59,90/ano com 7 dias grátis).

Detalhes da publicação e configuração em `docs/RELEASE.md`.

---

## 2.0.1 — Medir e blindar

**Por que primeiro:** sem números, cada decisão seguinte é chute. E a 2.0 acabou de chegar às mãos de usuários reais.

| Item | Por quê | Esforço |
|---|---|---|
| **Firebase Analytics + Crashlytics** (com aviso nos termos e Data Safety) | Ver retenção, funil do paywall e falhas reais; Firebase já está no app, custo zero | P |
| **App Check** (Play Integrity) — registrar, monitorar 1 semana, depois aplicar | Impede uso indevido do Firebase e da cota do Gemini | P |
| **Correções do Android vitals** e das primeiras avaliações | O que os usuários reais encontrarem | P–M |
| **Pedido de avaliação na loja** (In-App Review) depois de um marco da ofensiva | Mais avaliações boas = mais instalações; momento feliz = nota alta | P |
| ✅ Aviso do RevenueCat ao sair da conta | Já corrigido no código | — |

**Pronto quando:** painel com D1/D7, taxa de crash e conversão do paywall funcionando.

---

## 2.1 — Identidade (mascote)

**Por que agora:** é rápido, não depende de análise da Google e deixa o app com personalidade, o que costuma melhorar retenção e compartilhamento. As artes já existem em `design/mascot/` (exportar em WebP 512px antes de entrar em `assets/`).

| Item | Onde | Esforço |
|---|---|---|
| **Chamas novas da ofensiva** (`flames/`: out → legend) | Badge, tela da ofensiva, celebração, widget — mantendo as animações por cima | P |
| **Mascote por contexto** (`poses/`) | `wave` onboarding · `thinking` coach carregando e estados vazios · `party`/`medal` celebração e conquistas · `tired-coffee`/`charged` após check-in baixo/alto · `sleep`/`celebrate-sun` lembretes · `run`/`water`/`meditate`/`work` hábitos · `coach` chat | M |
| **Widget com mascote** que muda conforme o dia (períodos feitos, energia de hoje) | Tela inicial | P |
| **Ficha da loja em inglês e espanhol** + capturas novas com o mascote | Play Console | P |
| **Pôster de compartilhamento com o mascote** | Celebração | P |

Não usar a pose `doctor`: o Dispo não é app médico e a Play é rígida com isso em apps de saúde.

**Meta:** retenção D7 +10% e mais compartilhamentos da celebração (medido com o Analytics da 2.0.1).

---

## 2.2 — Saúde conectada (relógio) · carro-chefe do Dispo+

**Por que aqui:** é o maior diferencial competitivo e o melhor argumento para assinar, mas é o item mais caro e passa por análise da Google. Fazemos depois de já medir conversão (2.0.1) para saber o efeito real.

| Item | Detalhe | Esforço |
|---|---|---|
| **Health Connect (Android)** | Sono, passos, frequência cardíaca e VFC de qualquer relógio que sincroniza com o celular (Galaxy Watch, Pixel Watch, Mi Band, Garmin via app) | G |
| **Coach cruzando relógio × disposição** | "Nas noites com mais de 7h de sono, sua manhã rende 1,8 ponto a mais" | M |
| **Novas telas no histórico** | Gráfico de sono e passos ao lado da energia | M |
| **Paywall atualizado** | "Conecte seu relógio" vira o primeiro benefício | P |
| **Burocracia** | Formulário de permissões de saúde na Play Console, termos e Data Safety (dados de fitness/saúde do relógio), nova `TERMS_VERSION` | M |

**Meta:** conversão para Dispo+ ≥ 3% dos usuários ativos e churn mensal < 8%.

---

## 2.3 — Crescimento e receita

**Por que depois:** anúncio e indicação mexem com retenção e imagem; só ligamos com métricas de base para comparar.

| Item | Detalhe | Esforço |
|---|---|---|
| **Convide um amigo** | Link de convite; quem convida e quem entra ganham 7 dias de Dispo+ (RevenueCat promocional) | M |
| **Desafio semanal** | "Faça os 3 check-ins 5 dias esta semana", com selo e pôster para compartilhar | M |
| **Anúncios no plano grátis** (regras decididas em 10/12/2026, abaixo) | Dispo+ remove todos | M |
| **Teste A/B do paywall** (preço, anual × mensal em destaque) | RevenueCat Experiments | P |

**Regras dos anúncios** (decididas em 10/12/2026):
- Um intersticial **depois** de salvar o check-in (na volta para a Home), nunca antes ou durante o registro.
- No máximo 1 a cada ~4 h e **nada nos 3 primeiros dias** de uso.
- **Somente anúncios não personalizados** (dados de bem-estar são sensíveis pela LGPD).
- Antes de ligar: AdMob, `react-native-google-mobile-ads`, termos (seção de publicidade), Data Safety ("Contém anúncios", ID de publicidade) e política do AdMob para saúde/bem-estar.
- **Medir D7 e nota antes × depois.** Se caírem, trocar por anúncio **recompensado** opcional ("assista e ganhe um relatório extra do coach").

**Meta:** ≥ 15% dos novos usuários vindos de convite; receita de anúncios sem queda de D7 > 5%.

---

## 2.4 — Dispo no iPhone

**Por que só agora:** dobra o público, mas exige conta Apple Developer (US$ 99/ano), testes num iPhone real e revisão da App Store. Com o app já estável no Android, o custo de manutenção é menor.

| Item | Detalhe | Esforço |
|---|---|---|
| **Build e publicação na App Store** | `eas build -p ios`, ficha, capturas e App Privacy | M |
| **Sign in with Apple** | Obrigatório quando há login social | P |
| **Apple Health** | Mesmo recurso da 2.2, do lado iOS | M |
| **Widget iOS** (WidgetKit) | Ofensiva e check-in na tela inicial | M |
| **Assinatura na App Store** | Mesmo entitlement `plus` no RevenueCat | P |

**Meta:** publicado na App Store com nota ≥ 4,5 no primeiro mês.

---

## 3.0 — Dispo em todo lugar (2027)

- **Check-in pelo relógio** (Wear OS e Apple Watch): registrar a energia pelo pulso.
- **Painel web** com o histórico completo e os relatórios do coach.
- **Ofensiva em grupo** com amigos ou família.
- **Acessibilidade completa** (leitor de tela, fonte grande) e novos idiomas.

---

## Dispo+ hoje e o que entra em cada versão

| Benefício | Grátis | Dispo+ | Desde |
|---|---|---|---|
| Check-ins, ofensiva, conquistas, widget | ✅ | ✅ | 2.0 |
| Relatório do coach | Semanal | Diário | 2.0 |
| Chat com o coach | 3 perguntas | Ilimitado | 2.0 |
| Plano do dia nas notificações | — | ✅ | 2.0 |
| Proteção de ofensiva | — | 1 por semana | 2.0 |
| Hábitos personalizados | 1 | 6 | 2.0 |
| Histórico | 30 dias | Completo | 2.0 |
| **Dados do relógio** | — | ✅ | **2.2** |
| **Sem anúncios** | — | ✅ | **2.3** |

---

## Como medimos

| Métrica | Por que importa | Onde ver |
|---|---|---|
| Retenção D1 / D7 / D30 | Se o app virou hábito | Firebase Analytics (2.0.1) |
| % de dias com os 3 check-ins | Qualidade dos dados para a IA | Analytics |
| Uso do coach (relatórios, mensagens) | Se o diferencial é percebido | Analytics |
| Conversão para Dispo+ e churn | Sustentabilidade | RevenueCat |
| Nota na loja e taxa de crash | Qualidade percebida | Play Console |
| Custo do Gemini por usuário ativo | Margem | AI Studio |
