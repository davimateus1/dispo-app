export type StreakEffect = "breathe" | "glow" | "embers" | "orbit" | "crown";

// Three-layer flame palette: outer body, inner body, hot core.
export type FlamePalette = {
  outer: readonly [string, string];
  inner: readonly [string, string];
  core: string;
};

export interface StreakTier {
  id: "out" | "spark" | "flame" | "bonfire" | "blaze" | "comet" | "legend";
  min: number; // days needed
  flame: FlamePalette;
  effects: StreakEffect[];
}

// Streak journey. Names live in locales under `streak.tiers.<id>`.
export const STREAK_TIERS: StreakTier[] = [
  {
    id: "out",
    min: 0,
    flame: { outer: ["#B8BCC6", "#7C8291"], inner: ["#DADDE3", "#A9AEB9"], core: "#F3F4F6" },
    effects: [],
  },
  {
    id: "spark",
    min: 1,
    flame: { outer: ["#FCD34D", "#F59E0B"], inner: ["#FEF08A", "#FBBF24"], core: "#FFFBEB" },
    effects: ["breathe"],
  },
  {
    id: "flame",
    min: 7,
    flame: { outer: ["#FDBA74", "#EA580C"], inner: ["#FED7AA", "#FB923C"], core: "#FFF7ED" },
    effects: ["breathe", "glow"],
  },
  {
    id: "bonfire",
    min: 14,
    flame: { outer: ["#FB7185", "#DC2626"], inner: ["#FDBA74", "#F97316"], core: "#FEF3C7" },
    effects: ["breathe", "glow", "embers"],
  },
  {
    id: "blaze",
    min: 30,
    flame: { outer: ["#C084FC", "#7C3AED"], inner: ["#F5D0FE", "#D946EF"], core: "#FDF4FF" },
    effects: ["breathe", "glow", "embers"],
  },
  {
    id: "comet",
    min: 60,
    flame: { outer: ["#7DD3FC", "#2563EB"], inner: ["#C7D2FE", "#6366F1"], core: "#EEF2FF" },
    effects: ["breathe", "glow", "embers", "orbit"],
  },
  {
    id: "legend",
    min: 100,
    flame: { outer: ["#FDE68A", "#D97706"], inner: ["#FEF3C7", "#F59E0B"], core: "#FFFFFF" },
    effects: ["breathe", "glow", "embers", "orbit", "crown"],
  },
];

export const tierFor = (streak: number) =>
  [...STREAK_TIERS].reverse().find((t) => streak >= t.min) ?? STREAK_TIERS[0];

export const nextTier = (streak: number) => STREAK_TIERS.find((t) => t.min > streak) ?? null;
