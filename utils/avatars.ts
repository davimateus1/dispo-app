import type { MaterialCommunityIcons } from "@expo/vector-icons";

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

export interface Avatar {
  id: string; // stable: stored per user, never rename
  icon: IconName;
  colors: readonly [string, string]; // gradient, top-left to bottom-right
}

// Energy-themed avatars. Names live in locales under `avatars.<id>`.
export const AVATARS: Avatar[] = [
  { id: "avatar_1", icon: "weather-hurricane", colors: ["#6366F1", "#22D3EE"] },
  { id: "avatar_2", icon: "white-balance-sunny", colors: ["#F59E0B", "#F97316"] },
  { id: "avatar_3", icon: "battery-charging-high", colors: ["#10B981", "#34D399"] },
  { id: "avatar_4", icon: "star-four-points", colors: ["#8B5CF6", "#EC4899"] },
  { id: "avatar_5", icon: "rocket-launch", colors: ["#3B82F6", "#8B5CF6"] },
  { id: "avatar_6", icon: "lightbulb-on", colors: ["#FBBF24", "#F59E0B"] },
  { id: "avatar_7", icon: "flash", colors: ["#F43F5E", "#F59E0B"] },
  { id: "avatar_8", icon: "coffee", colors: ["#92400E", "#D97706"] },
  { id: "avatar_9", icon: "image-filter-hdr", colors: ["#0EA5E9", "#6366F1"] },
  { id: "avatar_10", icon: "crown", colors: ["#D97706", "#FACC15"] },
  { id: "avatar_11", icon: "diamond-stone", colors: ["#06B6D4", "#3B82F6"] },
  { id: "avatar_12", icon: "heart", colors: ["#F43F5E", "#EC4899"] },
  { id: "avatar_13", icon: "moon-waning-crescent", colors: ["#312E81", "#6366F1"] },
  { id: "avatar_14", icon: "atom", colors: ["#7C3AED", "#06B6D4"] },
  { id: "avatar_15", icon: "weather-windy", colors: ["#38BDF8", "#818CF8"] },
  { id: "avatar_16", icon: "waves", colors: ["#0284C7", "#06B6D4"] },
  { id: "avatar_17", icon: "sprout", colors: ["#16A34A", "#84CC16"] },
  { id: "avatar_18", icon: "cog", colors: ["#475569", "#94A3B8"] },
  { id: "avatar_19", icon: "target", colors: ["#EF4444", "#F97316"] },
  { id: "avatar_20", icon: "trophy", colors: ["#B45309", "#FBBF24"] },
  { id: "avatar_21", icon: "creation", colors: ["#EC4899", "#8B5CF6"] },
  { id: "avatar_22", icon: "fire", colors: ["#F97316", "#EF4444"] },
  { id: "avatar_23", icon: "weather-sunset", colors: ["#F97316", "#EC4899"] },
  { id: "avatar_24", icon: "meditation", colors: ["#8B5CF6", "#6366F1"] },
  { id: "avatar_25", icon: "run-fast", colors: ["#22C55E", "#14B8A6"] },
  { id: "avatar_26", icon: "music-note", colors: ["#EC4899", "#F43F5E"] },
  { id: "avatar_27", icon: "book-open-variant", colors: ["#0EA5E9", "#22D3EE"] },
  { id: "avatar_28", icon: "yin-yang", colors: ["#334155", "#6366F1"] },
  { id: "avatar_29", icon: "leaf", colors: ["#65A30D", "#22C55E"] },
  { id: "avatar_30", icon: "crystal-ball", colors: ["#A855F7", "#EC4899"] },
];

export const getAvatar = (id: string) => AVATARS.find((a) => a.id === id) ?? AVATARS[0];
