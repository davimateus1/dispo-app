import { createContext, ReactNode, useContext, useEffect, useMemo } from "react";
import { View, StyleSheet, type DimensionValue, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { useTheme } from "@/theme/ThemeProvider";
import { cardElevation, type ThemeMode } from "@/theme/colors";

// All bones in one skeleton pulse in sync from a single shared value.
const Pulse = createContext<SharedValue<number> | null>(null);

function SkeletonRoot({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const reduceMotion = useReducedMotion();
  const v = useSharedValue(0.55);
  useEffect(() => {
    if (reduceMotion) return;
    v.value = withRepeat(withTiming(1, { duration: 850, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [reduceMotion]);
  return (
    <Pulse.Provider value={v}>
      <View style={style} accessibilityRole="progressbar" accessibilityLabel="Loading">
        {children}
      </View>
    </Pulse.Provider>
  );
}

export function Bone({
  width = "100%",
  height = 14,
  radius = 8,
  style,
}: {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: ViewStyle;
}) {
  const { colors } = useTheme();
  const v = useContext(Pulse);
  const anim = useAnimatedStyle(() => ({ opacity: v ? v.value : 1 }));
  return (
    <Animated.View
      style={[{ width, height, borderRadius: radius, backgroundColor: colors.surface }, style, anim]}
    />
  );
}

function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { colors, mode } = useTheme();
  const s = useMemo(() => cardStyle(colors, mode), [colors, mode]);
  return <View style={[s.card, style]}>{children}</View>;
}

/** Row placeholder: icon square + two text lines (+ optional trailing value). */
function RowBone({ trailing }: { trailing?: boolean }) {
  return (
    <View style={styles.row}>
      <Bone width={44} height={44} radius={14} />
      <View style={{ flex: 1, gap: 8 }}>
        <Bone width="55%" height={14} />
        <Bone width="80%" height={12} />
      </View>
      {trailing && <Bone width={32} height={28} radius={8} />}
    </View>
  );
}

export function HomeSkeleton() {
  return (
    <SkeletonRoot style={{ gap: 20 }}>
      <Bone height={168} radius={20} />
      <Bone height={56} radius={14} />
      <Bone width={90} height={20} />
      <Card>
        <RowBone />
      </Card>
      <Card>
        <RowBone />
      </Card>
      <Card style={{ gap: 16 }}>
        <Bone width="50%" height={18} />
        <View style={{ flexDirection: "row", gap: 8, height: 150, alignItems: "flex-end" }}>
          {[60, 90, 40, 110, 75, 95, 130].map((h, i) => (
            <Bone key={i} width={undefined} height={h} radius={10} style={{ flex: 1 }} />
          ))}
        </View>
      </Card>
    </SkeletonRoot>
  );
}

export function HistorySkeleton() {
  return (
    <SkeletonRoot style={{ gap: 16, paddingHorizontal: 24 }}>
      <View style={{ flexDirection: "row", gap: 12 }}>
        {[0, 1, 2].map((i) => (
          <Card key={i} style={{ flex: 1, gap: 12 }}>
            <Bone width={8} height={8} radius={4} />
            <Bone width="70%" height={12} />
            <Bone width="45%" height={26} />
          </Card>
        ))}
      </View>
      <Bone height={96} radius={20} />
      <Card>
        <RowBone />
      </Card>
      {[0, 1, 2].map((i) => (
        <Card key={i}>
          <RowBone trailing />
        </Card>
      ))}
    </SkeletonRoot>
  );
}

export function ProfileSkeleton() {
  return (
    <SkeletonRoot style={{ gap: 20, paddingHorizontal: 24, paddingTop: 16 }}>
      <Bone height={210} radius={24} />
      {[3, 2].map((rows, g) => (
        <View key={g} style={{ gap: 10 }}>
          <Bone width={90} height={12} />
          <Card style={{ gap: 18 }}>
            {Array.from({ length: rows }, (_, i) => (
              <RowBone key={i} />
            ))}
          </Card>
        </View>
      ))}
    </SkeletonRoot>
  );
}

/** Inline placeholder for a single card while one section loads (e.g. AI coach). */
export function CardSkeleton() {
  return (
    <SkeletonRoot>
      <Card style={{ gap: 12 }}>
        <Bone width="40%" height={14} />
        <Bone width="95%" height={18} />
        <Bone width="80%" height={12} />
        <Bone width="70%" height={12} />
      </Card>
    </SkeletonRoot>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 14 },
});

const cardStyle = (colors: ReturnType<typeof useTheme>["colors"], mode: ThemeMode) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardBackground,
      borderRadius: 18,
      padding: 16,
      ...cardElevation(mode),
    },
  });
