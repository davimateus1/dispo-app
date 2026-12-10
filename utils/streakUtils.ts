import type { EnergyEntry } from "@/types";
import { getLocalDateKey } from "./dateUtils";

/**
 * Calcula o streak de dias consecutivos com registros
 * Um dia conta como completo quando há 3 ou mais registros de disposição
 * Preserva a ofensiva mesmo que hoje não esteja completo (desde que ontem esteja)
 */
export function calculateStreak(
  entries: EnergyEntry[],
  frozen: string[] = [], // protected days: don't break the streak, don't add to it
  today = new Date()
): number {
  if (entries.length === 0) return 0;
  const frozenSet = new Set(frozen);

  const periodCounts: Record<string, Set<string>> = {};
  entries.forEach((e) => {
    if (!periodCounts[e.date]) {
      periodCounts[e.date] = new Set();
    }
    periodCounts[e.date].add(e.period);
  });

  const todayKey = getLocalDateKey(today);
  const todayPeriods = periodCounts[todayKey] || new Set();
  const todayCompleted =
    todayPeriods.has("morning") &&
    todayPeriods.has("afternoon") &&
    todayPeriods.has("night");

  let streak = todayCompleted ? 1 : 0;
  for (let i = 1; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateKey(d);
    const dayPeriods = periodCounts[key] || new Set();
    const dayComplete =
      dayPeriods.has("morning") &&
      dayPeriods.has("afternoon") &&
      dayPeriods.has("night");
    if (dayComplete) streak++;
    else if (!frozenSet.has(key)) break;
  }

  return streak;
}

/**
 * Determina o ícone baseado no nível de streak
 */
export function getStreakIcon(streak: number): string {
  if (streak >= 100) return "flame";
  if (streak >= 50) return "flame";
  if (streak >= 25) return "flame";
  if (streak >= 10) return "flame";
  return "flame-outline";
}

/**
 * Determina a cor baseada no nível de streak
 * Muda conforme alcança metas (10, 25, 50, 100+)
 */
export function getStreakColor(streak: number, colors: any): string {
  if (streak >= 100) return colors.error;
  if (streak >= 50) return colors.warning;
  if (streak >= 25) return colors.success;
  if (streak >= 10) return colors.success;
  return colors.primary;
}

/**
 * Retorna configurações visuais progressivas baseadas no streak
 * Inclui tamanho, brilho e animação
 */
export interface StreakVisuals {
  size: number;
  shadowColor: string;
  shadowRadius: number;
  shouldPulse: boolean;
  shadowOpacity: number;
}

export function getStreakVisuals(streak: number, colors: any): StreakVisuals {
  if (streak >= 100) {
    return {
      size: 28,
      shadowColor: colors.error,
      shadowRadius: 12,
      shouldPulse: true,
      shadowOpacity: 0.8,
    };
  }
  if (streak >= 50) {
    return {
      size: 28,
      shadowColor: colors.warning,
      shadowRadius: 10,
      shouldPulse: true,
      shadowOpacity: 0.6,
    };
  }
  if (streak >= 25) {
    return {
      size: 26,
      shadowColor: colors.success,
      shadowRadius: 8,
      shouldPulse: false,
      shadowOpacity: 0.4,
    };
  }
  if (streak >= 10) {
    return {
      size: 24,
      shadowColor: colors.success,
      shadowRadius: 6,
      shouldPulse: false,
      shadowOpacity: 0.3,
    };
  }
  return {
    size: 20,
    shadowColor: colors.primary,
    shadowRadius: 0,
    shouldPulse: false,
    shadowOpacity: 0,
  };
}
