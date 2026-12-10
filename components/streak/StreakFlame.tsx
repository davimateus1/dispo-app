import { useEffect, useMemo } from "react";
import { View, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { Flame } from "@/components/streak/Flame";
import type { StreakTier } from "@/utils/streakTiers";

const ease = Easing.inOut(Easing.sin);

/** A spark rising from the flame and fading out, looping with its own delay. */
function Ember({ size, color, x, delay }: { size: number; color: string; x: number; delay: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withRepeat(withTiming(1, { duration: 2000, easing: Easing.out(Easing.quad) }), -1, false));
  }, []);
  const style = useAnimatedStyle(() => ({
    opacity: p.value < 0.2 ? p.value * 4 : 0.8 * (1 - p.value),
    transform: [
      { translateY: -p.value * size * 0.9 },
      { translateX: Math.sin(p.value * 7 + x) * 5 },
      { scale: 1 - p.value * 0.6 },
    ],
  }));
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          bottom: size * 0.35,
          left: "50%",
          marginLeft: x,
          width: 5,
          height: 5,
          borderRadius: 3,
          backgroundColor: color,
          shadowColor: color,
          shadowOpacity: 1,
          shadowRadius: 4,
        },
        style,
      ]}
    />
  );
}

/** Tier-driven animated flame: flicker, halo glow, embers, orbiting lights, crown. */
export function StreakFlame({ tier, size = 110 }: { tier: StreakTier; size?: number }) {
  const reduceMotion = useReducedMotion();
  const has = (e: string) => tier.effects.includes(e as any);
  const anim = (e: string) => has(e) && !reduceMotion;
  const flick = useSharedValue(0);
  const core = useSharedValue(0);
  const halo = useSharedValue(0);
  const spin = useSharedValue(0);

  useEffect(() => {
    if (anim("breathe")) {
      flick.value = withRepeat(withTiming(1, { duration: 900, easing: ease }), -1, true);
      core.value = withRepeat(withTiming(1, { duration: 520, easing: ease }), -1, true);
    }
    if (anim("glow")) halo.value = withRepeat(withTiming(1, { duration: 1600, easing: ease }), -1, true);
    if (anim("orbit")) spin.value = withRepeat(withTiming(360, { duration: 6000, easing: Easing.linear }), -1, false);
  }, [tier.id, reduceMotion]);

  // Flame stretches up and narrows slightly, anchored at its base.
  const flameStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: size * 0.6 },
      { scaleY: 1 + flick.value * 0.06 },
      { scaleX: 1 - flick.value * 0.03 },
      { skewX: `${(core.value - 0.5) * 3}deg` },
      { translateY: -size * 0.6 },
    ],
  }));
  const glowOn = has("glow"); // plain value: worklets can't call JS functions
  const haloStyle = useAnimatedStyle(() => ({
    opacity: glowOn ? 0.45 + halo.value * 0.4 : 0,
    transform: [{ scale: 0.92 + halo.value * 0.12 }],
  }));
  const orbitStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));

  const embers = useMemo(() => [-14, -6, 2, 9, 15].map((x, i) => ({ x, delay: i * 380 })), []);
  const box = size * 1.7;
  const glowColor = tier.flame.outer[1];

  return (
    <View style={{ width: box, height: box, alignItems: "center", justifyContent: "center" }}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.center, haloStyle]}>
        <Svg width={box} height={box}>
          <Defs>
            <RadialGradient id="halo" cx="50%" cy="55%" r="50%">
              <Stop offset="0" stopColor={glowColor} stopOpacity={0.55} />
              <Stop offset="0.6" stopColor={glowColor} stopOpacity={0.12} />
              <Stop offset="1" stopColor={glowColor} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={box / 2} cy={box / 2} r={box / 2} fill="url(#halo)" />
        </Svg>
      </Animated.View>

      {has("orbit") && (
        <Animated.View style={[{ position: "absolute", width: size * 1.45, height: size * 1.45 }, orbitStyle]}>
          {[0, 120, 240].map((deg) => (
            <View key={deg} style={[StyleSheet.absoluteFill, styles.center, { transform: [{ rotate: `${deg}deg` }] }]}>
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: tier.flame.inner[0],
                  shadowColor: glowColor,
                  shadowOpacity: 1,
                  shadowRadius: 6,
                  elevation: 4,
                }}
              />
            </View>
          ))}
        </Animated.View>
      )}

      {has("crown") && (
        <View style={{ position: "absolute", top: box * 0.0 }}>
          <MaterialCommunityIcons name="crown" size={size * 0.3} color={tier.flame.outer[0]} />
        </View>
      )}

      <Animated.View style={flameStyle}>
        <Flame palette={tier.flame} size={size} />
      </Animated.View>

      {anim("embers") && embers.map((e, i) => <Ember key={i} size={size} color={tier.flame.inner[0]} x={e.x} delay={e.delay} />)}
    </View>
  );
}

const styles = StyleSheet.create({ center: { alignItems: "center", justifyContent: "center" } });
