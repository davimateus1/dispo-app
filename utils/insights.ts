import type { DailyStats, EnergyEntry, Period } from "@/types";
import { getLocalDateKey } from "./dateUtils";

export const InsightsGenerator = {
  generateInsights(entries: EnergyEntry[]): string[] {
    if (entries.length < 7) {
      return [
        "Continue registrando sua disposição para receber insights personalizados.",
      ];
    }

    const sixMonthsAgo = Date.now() - 6 * 30 * 24 * 60 * 60 * 1000;
    const recentEntries = entries.filter((e) => e.timestamp >= sixMonthsAgo);

    if (recentEntries.length < 7) {
      return [
        "Continue registrando sua disposição para receber insights personalizados.",
      ];
    }

    const insights: string[] = [];

    const periodAverages = this.calculatePeriodAverages(recentEntries);
    const bestPeriod = Object.entries(periodAverages).sort(
      (a, b) => b[1] - a[1]
    )[0];

    if (bestPeriod) {
      const periodNames = {
        morning: "manhã",
        afternoon: "tarde",
        night: "noite",
      };
      insights.push(
        `Você tende a ter mais energia pela ${
          periodNames[bestPeriod[0] as keyof typeof periodNames]
        }.`
      );
    }

    const dayAverages = this.calculateDayAverages(recentEntries);
    if (dayAverages.length > 0) {
      const bestDay = dayAverages.sort((a, b) => b.average - a.average)[0];
      const bestDate = new Date(bestDay.date + "T00:00:00");
      const formattedDate = bestDate.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      });
      const dayName = bestDate.toLocaleDateString("pt-BR", {
        weekday: "long",
      });
      insights.push(
        `Seu melhor dia foi ${formattedDate} (${dayName}) com disposição ${bestDay.average.toFixed(
          1
        )}.`
      );
    }

    const lastSevenDays = recentEntries.slice(-7);
    const sevenToFourteenDaysAgo = recentEntries.slice(-14, -7);

    if (sevenToFourteenDaysAgo.length >= 5) {
      const recentAvg =
        lastSevenDays.reduce((sum, e) => sum + e.score, 0) /
        lastSevenDays.length;
      const olderAvg =
        sevenToFourteenDaysAgo.reduce((sum, e) => sum + e.score, 0) /
        sevenToFourteenDaysAgo.length;

      if (recentAvg > olderAvg + 0.5) {
        insights.push(
          "Sua energia tem aumentado nos últimos dias. Continue assim!"
        );
      } else if (recentAvg < olderAvg - 0.5) {
        insights.push("Sua energia tem diminuído. Considere descansar mais.");
      }
    }

    return insights.slice(0, 3);
  },

  generateTips(entries: EnergyEntry[]): string[] {
    const tips: string[] = [];

    if (entries.length === 0) {
      return [
        "Comece registrando sua disposição para receber dicas personalizadas.",
      ];
    }

    const averageScore =
      entries.reduce((sum, e) => sum + e.score, 0) / entries.length;

    const recentEntries = entries.slice(-7);
    const lastEntry = entries[entries.length - 1];

    if (recentEntries.length > 0) {
      const recentAvg =
        recentEntries.reduce((sum, e) => sum + e.score, 0) /
        recentEntries.length;
      if (recentAvg < 5 && lastEntry.score < 4) {
        tips.push(
          "🌙 Sua energia está baixa. Considere uma pausa: respire fundo por 2 minutos."
        );
        tips.push(
          "💧 Você pode estar desidratado. Beba um copo de água agora."
        );
      }
    }

    const periodScores = {
      morning: entries.filter((e) => e.period === "morning"),
      afternoon: entries.filter((e) => e.period === "afternoon"),
      night: entries.filter((e) => e.period === "night"),
    };

    const morningAvg =
      periodScores.morning.length > 0
        ? periodScores.morning.reduce((sum, e) => sum + e.score, 0) /
          periodScores.morning.length
        : 0;
    const afternoonAvg =
      periodScores.afternoon.length > 0
        ? periodScores.afternoon.reduce((sum, e) => sum + e.score, 0) /
          periodScores.afternoon.length
        : 0;
    const nightAvg =
      periodScores.night.length > 0
        ? periodScores.night.reduce((sum, e) => sum + e.score, 0) /
          periodScores.night.length
        : 0;

    if (nightAvg < morningAvg - 1) {
      tips.push(
        "🌙 À noite sua energia cai. Tente reduzir cafeína após 15h e dormir 15min mais cedo."
      );
    }

    if (morningAvg < 5) {
      tips.push(
        "☀️ Sua manhã é fraca. Tente beber água morna ao acordar e se expor ao sol."
      );
    }

    if (afternoonAvg < 4 && afternoonAvg > 0) {
      tips.push(
        "⚡ Seu fim de tarde é difícil. Um lanche com proteína às 15h pode ajudar."
      );
    }

    if (averageScore < 5) {
      tips.push(
        "🏃 Movimento ajuda: 10 minutos de caminhada leve podem aumentar sua disposição em 2-3 pontos."
      );
      tips.push(
        "😴 Você pode estar precisando de mais sono. Tente 8 horas por noite."
      );
    } else if (averageScore < 7) {
      tips.push(
        "✨ Você está equilibrado! Mantenha sua rotina e adicione movimentação leve."
      );
      tips.push(
        "🎯 Seu pico de energia é o melhor momento para tarefas importantes."
      );
    } else {
      tips.push(
        "⚡ Excelente energia! Use seu pico para colaborar e motivar outras pessoas."
      );
      tips.push("📈 Identifique o que funcionou hoje e repita amanhã.");
    }

    const comments = entries.filter((e) => e.comment && e.comment.trim());
    if (comments.length > 0) {
      const hasWaterMention = comments.some((c) =>
        c.comment?.toLowerCase().includes("água")
      );
      const hasExerciseMention = comments.some((c) =>
        c.comment?.toLowerCase().includes("exercício|caminhada|movimento")
      );

      if (!hasWaterMention && averageScore < 6) {
        tips.push(
          "💧 Teste beber 2-3L de água por dia e veja o impacto na sua energia."
        );
      }
      if (!hasExerciseMention && averageScore < 6) {
        tips.push(
          "🚶 Adicione 15-20 min de movimento (caminha, yoga, dança) em seu dia."
        );
      }
    }

    return tips.slice(0, 3);
  },

  generateHabits(entries: EnergyEntry[]): string[] {
    if (entries.length === 0) {
      return [
        "Separe 5 minutos para planejar o dia e registrar sua disposição após cada bloco (manhã, tarde, noite).",
      ];
    }

    const habits: string[] = [];
    const averageScore =
      entries.reduce((sum, e) => sum + e.score, 0) / entries.length;

    const lowPeriod = this.findLowestPeriod(entries);
    if (lowPeriod) {
      const periodMap = {
        morning: "manhã",
        afternoon: "tarde",
        night: "noite",
      } as const;
      habits.push(
        `Reserve 10 minutos na ${periodMap[lowPeriod]} para respiração ou alongamento para recuperar energia.`
      );
    }

    if (averageScore < 6) {
      habits.push(
        "Inclua uma caminhada curta entre tarefas para não deixar a energia cair de uma vez.",
        "Crie um lembrete de água a cada 2 horas até bater 2 litros diários."
      );
    } else {
      habits.push(
        "Proteja um bloco de foco de 25 minutos sem interrupções logo após seu pico de energia.",
        "Feche o dia anotando 1 coisa que funcionou bem para repetir amanhã."
      );
    }

    return habits.slice(0, 3);
  },

  generateActionPlan(entries: EnergyEntry[]): string[] {
    if (entries.length < 3) {
      return [
        "Faça 3 registros em dias diferentes para liberar um plano de ação personalizado.",
      ];
    }

    const actions: string[] = [];
    const lowPeriod = this.findLowestPeriod(entries);
    if (lowPeriod) {
      const periodMap = {
        morning: "manhã",
        afternoon: "tarde",
        night: "noite",
      } as const;
      actions.push(
        `Identificamos que sua energia costuma cair na ${periodMap[lowPeriod]}. Programe um lembrete de pausa leve 1 hora antes desse horário.`
      );
    }

    const lastThree = entries.slice(-3);
    const hasComments = lastThree.some((e) => Boolean(e.comment?.trim()));
    if (!hasComments) {
      actions.push(
        "Adicione um detalhe rápido nas notas (sono, estresse, alimentação) para que os insights fiquem mais assertivos."
      );
    }

    actions.push(
      "Use o checklist diário para marcar hidratação, refeição equilibrada, movimento e bloco de foco. Isso ajuda a equilibrar os períodos mais baixos."
    );

    return actions.slice(0, 3);
  },

  findLowestPeriod(entries: EnergyEntry[]): Period | null {
    const periodAverages = this.calculatePeriodAverages(entries);
    const ordered = Object.entries(periodAverages).sort((a, b) => a[1] - b[1]);
    const [lowestKey, lowestValue] = ordered[0];
    if (lowestValue === 0) return null;
    return lowestKey as Period;
  },

  calculatePeriodAverages(entries: EnergyEntry[]): Record<string, number> {
    const periods: Record<string, number[]> = {
      morning: [],
      afternoon: [],
      night: [],
    };

    entries.forEach((entry) => {
      periods[entry.period].push(entry.score);
    });

    return {
      morning:
        periods.morning.length > 0
          ? periods.morning.reduce((a, b) => a + b, 0) / periods.morning.length
          : 0,
      afternoon:
        periods.afternoon.length > 0
          ? periods.afternoon.reduce((a, b) => a + b, 0) /
            periods.afternoon.length
          : 0,
      night:
        periods.night.length > 0
          ? periods.night.reduce((a, b) => a + b, 0) / periods.night.length
          : 0,
    };
  },

  calculateDayAverages(entries: EnergyEntry[]): DailyStats[] {
    const dayMap: Record<string, number[]> = {};

    entries.forEach((entry) => {
      if (!dayMap[entry.date]) {
        dayMap[entry.date] = [];
      }
      dayMap[entry.date].push(entry.score);
    });

    return Object.entries(dayMap)
      .filter(([_, scores]) => scores.length > 0)
      .map(([date, scores]) => ({
        date,
        average: scores.reduce((a, b) => a + b, 0) / scores.length,
      }));
  },

  getPersonalRecords(entries: EnergyEntry[]) {
    if (entries.length === 0) {
      return { bestDay: null, bestWeek: null, bestMonth: null };
    }

    const sixMonthsAgo = Date.now() - 6 * 30 * 24 * 60 * 60 * 1000;
    const recentEntries = entries.filter((e) => e.timestamp >= sixMonthsAgo);

    const dailyStats = this.calculateDayAverages(recentEntries);
    if (dailyStats.length === 0) {
      return { bestDay: null, bestWeek: null, bestMonth: null };
    }

    const bestDay = dailyStats.reduce((best, curr) =>
      curr.average > best.average ? curr : best
    );

    const weekMap: Record<string, number[]> = {};
    dailyStats.forEach((dayStats) => {
      const d = new Date(dayStats.date);
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const weekKey = getLocalDateKey(weekStart);
      if (!weekMap[weekKey]) weekMap[weekKey] = [];
      weekMap[weekKey].push(dayStats.average);
    });

    const bestWeek = Object.entries(weekMap)
      .map(([date, dayAverages]) => ({
        date,
        avg: dayAverages.reduce((a, b) => a + b, 0) / dayAverages.length,
      }))
      .reduce((best, curr) => (curr.avg > best.avg ? curr : best), {
        date: "",
        avg: 0,
      });

    const monthMap: Record<string, number[]> = {};
    dailyStats.forEach((dayStats) => {
      const monthKey = dayStats.date.slice(0, 7);
      if (!monthMap[monthKey]) monthMap[monthKey] = [];
      monthMap[monthKey].push(dayStats.average);
    });

    const bestMonth = Object.entries(monthMap)
      .map(([month, dayAverages]) => ({
        month,
        avg: dayAverages.reduce((a, b) => a + b, 0) / dayAverages.length,
      }))
      .reduce((best, curr) => (curr.avg > best.avg ? curr : best), {
        month: "",
        avg: 0,
      });

    return {
      bestDay: {
        date: bestDay.date,
        score: Number(bestDay.average.toFixed(1)),
      },
      bestWeek: bestWeek.date
        ? { date: bestWeek.date, avg: Number(bestWeek.avg.toFixed(1)) }
        : null,
      bestMonth: bestMonth.month
        ? { month: bestMonth.month, avg: Number(bestMonth.avg.toFixed(1)) }
        : null,
    };
  },

  getHabitCorrelations(entries: EnergyEntry[], habits: any[]) {
    if (entries.length < 5) return [];

    const correlations: string[] = [];

    const hydrationDays = habits.filter((h) => h.hydration).map((h) => h.date);
    const hydrationScores = entries
      .filter((e) => hydrationDays.includes(e.date))
      .map((e) => e.score);
    const nonHydrationScores = entries
      .filter((e) => !hydrationDays.includes(e.date))
      .map((e) => e.score);

    if (hydrationScores.length > 0 && nonHydrationScores.length > 0) {
      const hydAvg =
        hydrationScores.reduce((a, b) => a + b, 0) / hydrationScores.length;
      const nonHydAvg =
        nonHydrationScores.reduce((a, b) => a + b, 0) /
        nonHydrationScores.length;
      if (hydAvg > nonHydAvg + 0.3) {
        const diff = (hydAvg - nonHydAvg).toFixed(1);
        correlations.push(
          `Quando você hidrata, sua energia sobe em média ${diff} pontos.`
        );
      }
    }

    const movementDays = habits.filter((h) => h.movement).map((h) => h.date);
    const movementScores = entries
      .filter((e) => movementDays.includes(e.date))
      .map((e) => e.score);
    const noMovementScores = entries
      .filter((e) => !movementDays.includes(e.date))
      .map((e) => e.score);

    if (movementScores.length > 0 && noMovementScores.length > 0) {
      const movAvg =
        movementScores.reduce((a, b) => a + b, 0) / movementScores.length;
      const noMovAvg =
        noMovementScores.reduce((a, b) => a + b, 0) / noMovementScores.length;
      if (movAvg > noMovAvg + 0.5) {
        const diff = (((movAvg - noMovAvg) / noMovAvg) * 100).toFixed(0);
        correlations.push(
          `Dias com movimento têm ${diff}% mais energia em média.`
        );
      }
    }

    const ptWeekdays = [
      "domingo",
      "segunda",
      "terça",
      "quarta",
      "quinta",
      "sexta",
      "sábado",
    ];

    const weekdayMap: Record<number, number[]> = {
      0: [],
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
      6: [],
    };

    entries.forEach((e) => {
      const wd = new Date(e.date).getDay();
      weekdayMap[wd].push(e.score);
    });

    const avgScores = Object.entries(weekdayMap)
      .map(([wd, scores]) => ({
        wd: Number(wd),
        avg: scores.length
          ? scores.reduce((a, b) => a + b, 0) / scores.length
          : 0,
      }))
      .filter((x) => x.avg > 0);

    if (avgScores.length > 1) {
      const overallAvg =
        entries.reduce((sum, e) => sum + e.score, 0) / entries.length;
      const bestWeekday = avgScores.reduce((best, curr) =>
        curr.avg > best.avg ? curr : best
      );

      if (bestWeekday.avg > overallAvg + 0.5) {
        const diff = (
          ((bestWeekday.avg - overallAvg) / overallAvg) *
          100
        ).toFixed(0);
        correlations.push(
          `Suas ${
            ptWeekdays[bestWeekday.wd]
          }s são ${diff}% melhores que a média.`
        );
      }
    }

    return correlations;
  },
};
