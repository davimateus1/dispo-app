import { FlexWidget, SvgWidget, TextWidget } from "react-native-android-widget";
import { tierFor } from "@/utils/streakTiers";
import { getLocalDateKey } from "@/utils/dateUtils";
import { OUTER, INNER, CORE } from "@/components/streak/Flame";
import type { WidgetSnapshot } from "./snapshot";

const PERIODS = ["morning", "afternoon", "night"] as const;
const BRAND = { from: "#5B4BDB", to: "#8657F0" } as const;

const flameSvg = (streak: number) => {
  const f = tierFor(streak).flame;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120">
<defs><linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f.outer[0]}"/><stop offset="1" stop-color="${f.outer[1]}"/></linearGradient>
<linearGradient id="i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f.inner[0]}"/><stop offset="1" stop-color="${f.inner[1]}"/></linearGradient></defs>
<path d="${OUTER}" fill="url(#o)"/><path d="${INNER}" fill="url(#i)"/><path d="${CORE}" fill="${f.core}"/></svg>`;
};

/** Home-screen widget: streak + today's three periods. Tapping opens the check-in. */
export function StreakWidget({ snapshot }: { snapshot: WidgetSnapshot | null }) {
  const today = getLocalDateKey(new Date());
  const s = snapshot;
  // A snapshot from another day: today's periods are still empty.
  const logged = new Set(s && s.date === today ? s.periods : []);
  const streak = s?.streak ?? 0;
  const labels = s?.labels ?? {
    days: "dias seguidos",
    cta: "Registrar agora",
    done: "Dia garantido",
    morning: "Manhã",
    afternoon: "Tarde",
    night: "Noite",
  };
  const done = logged.size === 3;

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: "dispo://check-in" }}
      style={{
        height: "match_parent",
        width: "match_parent",
        flexDirection: "row",
        alignItems: "center",
        padding: 14,
        borderRadius: 24,
        backgroundGradient: { ...BRAND, orientation: "TL_BR" },
      }}
    >
      <FlexWidget style={{ height: "match_parent", alignItems: "center", justifyContent: "center", marginRight: 14 }}>
        <SvgWidget svg={flameSvg(streak)} style={{ width: 48, height: 58 }} />
      </FlexWidget>

      <FlexWidget style={{ flex: 1, height: "match_parent", flexDirection: "column", justifyContent: "center" }}>
        <TextWidget text={String(streak)} style={{ fontSize: 34, fontWeight: "800", color: "#FFFFFF" }} />
        <TextWidget text={labels.days} style={{ fontSize: 13, color: "#E9E5FF" }} />
        <FlexWidget style={{ flexDirection: "row", marginTop: 8 }}>
          {PERIODS.map((p) => (
            <FlexWidget
              key={p}
              style={{
                paddingHorizontal: 8,
                paddingVertical: 4,
                marginRight: 6,
                borderRadius: 999,
                backgroundColor: logged.has(p) ? "#FFFFFF" : "rgba(255, 255, 255, 0.18)",
              }}
            >
              <TextWidget
                text={`${logged.has(p) ? "✓ " : ""}${labels[p]}`}
                style={{ fontSize: 11, fontWeight: "700", color: logged.has(p) ? BRAND.from : "#FFFFFF" }}
              />
            </FlexWidget>
          ))}
        </FlexWidget>
        <TextWidget
          text={done ? labels.done : labels.cta}
          style={{ fontSize: 12, fontWeight: "700", color: "#FFFFFF", marginTop: 6 }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
