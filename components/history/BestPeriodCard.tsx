import { useMemo } from "react";
import { Text } from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { InfoCard, infoTextStyles } from "@/components/InfoCard";
import type { Period } from "@/types";

const ICONS = { morning: "alarm-outline", afternoon: "sunny-outline", night: "moon-outline" } as const;

type Props = {
  period: Period;
  average: number;
  getPeriodLabel: (p: Period | "all") => string;
};

export function BestPeriodCard({ period, average, getPeriodLabel }: Props) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const text = useMemo(() => infoTextStyles(colors), [colors]);

  if (average === 0) return null;

  return (
    <InfoCard icon={ICONS[period]} tone={colors[period]} label={t("trend.bestMoment")}>
      <Text style={text.main}>
        {t("trend.bestTime")}{" "}
        <Text style={{ color: colors[period], fontWeight: "800" }}>{getPeriodLabel(period)}</Text>
      </Text>
      <Text style={text.sub}>{t("trend.averageDisposition", { average })}</Text>
    </InfoCard>
  );
}
