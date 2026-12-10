import { useMemo } from "react";
import { Text } from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { InfoCard, infoTextStyles } from "@/components/InfoCard";

type Trend = {
  direction: "up" | "down" | "stable";
  difference: number;
};

export function TrendCard({ trend }: { trend: Trend | null }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const text = useMemo(() => infoTextStyles(colors), [colors]);

  if (!trend) return null;

  const config = {
    up: { icon: "trending-up", tone: colors.success, text: t("trend.improving", { difference: trend.difference }) },
    down: { icon: "trending-down", tone: colors.afternoon, text: t("trend.declining", { difference: trend.difference }) },
    stable: { icon: "remove-outline", tone: colors.primary, text: t("trend.stable") },
  } as const;
  const c = config[trend.direction];

  return (
    <InfoCard icon={c.icon} tone={c.tone} label={t("trend.title")}>
      <Text style={text.main}>{c.text}</Text>
    </InfoCard>
  );
}
