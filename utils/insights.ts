import type { EnergyEntry, DailyStats } from "@/types";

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
