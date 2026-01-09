import type { EnergyEntry, DailyStats, Period } from "@/types";

export const InsightsGenerator = {
  generateInsights(entries: EnergyEntry[]): string[] {
    if (entries.length < 7) {
      return [
        "Continue registrando sua disposição para receber insights personalizados.",
      ];
    }

    const insights: string[] = [];

    const periodAverages = this.calculatePeriodAverages(entries);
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

    const dayAverages = this.calculateDayAverages(entries);
    if (dayAverages.length > 0) {
      const bestDay = dayAverages.sort((a, b) => b.average - a.average)[0];
      const dayName = new Date(bestDay.date).toLocaleDateString("pt-BR", {
        weekday: "long",
      });
      insights.push(`Seu dia mais disposto costuma ser na ${dayName}.`);
    }

    const recentEntries = entries.slice(-7);
    const olderEntries = entries.slice(-14, -7);

    if (olderEntries.length >= 5) {
      const recentAvg =
        recentEntries.reduce((sum, e) => sum + e.score, 0) /
        recentEntries.length;
      const olderAvg =
        olderEntries.reduce((sum, e) => sum + e.score, 0) / olderEntries.length;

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

    if (averageScore < 5) {
      tips.push(
        "Tente dormir pelo menos 7-8 horas por noite para melhorar sua energia."
      );
      tips.push(
        "Exercícios leves podem aumentar significativamente sua disposição."
      );
      tips.push("Mantenha-se hidratado ao longo do dia.");
    } else if (averageScore < 7) {
      tips.push(
        "Você está indo bem! Considere adicionar uma caminhada diária."
      );
      tips.push(
        "Momentos de pausa durante o dia podem ajudar a manter sua energia."
      );
    } else {
      tips.push("Excelente energia! Continue mantendo seus hábitos saudáveis.");
      tips.push(
        "Compartilhe suas rotinas com amigos que possam se beneficiar."
      );
    }

    const lowNightScores = entries.filter(
      (e) => e.period === "night" && e.score < 5
    );
    if (lowNightScores.length > entries.length * 0.5) {
      tips.push("Sua energia costuma cair à noite. Evite cafeína após as 15h.");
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

    return Object.entries(dayMap).map(([date, scores]) => ({
      date,
      average: scores.reduce((a, b) => a + b, 0) / scores.length,
    }));
  },
};
