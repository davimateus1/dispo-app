import { useEffect } from "react";
import { View, Text, type TextStyle, type StyleProp } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** One odometer column: the 0–9 strip slides to `digit` on the UI thread. */
function Digit({
  digit,
  height,
  style,
  delay,
  duration,
}: {
  digit: number;
  height: number;
  style: StyleProp<TextStyle>;
  delay: number;
  duration: number;
}) {
  const reduce = useReducedMotion();
  const y = useSharedValue(reduce ? -digit * height : 0);

  useEffect(() => {
    const to = -digit * height;
    y.value = reduce ? to : withDelay(delay, withTiming(to, { duration, easing: Easing.out(Easing.cubic) }));
  }, [digit, height, reduce]);

  const strip = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));

  return (
    <View style={{ height, overflow: "hidden" }}>
      <Animated.View style={strip}>
        {DIGITS.map((d) => (
          <Text key={d} style={[style, { height, lineHeight: height }]}>
            {d}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

/**
 * Number that rolls into place like an odometer, smooth even while other animations run.
 * `height` must match the text's lineHeight. Reduced motion shows the value directly.
 */
export function AnimatedNumber({
  value,
  height,
  style,
  delay = 0,
  duration = 1100,
}: {
  value: number;
  height: number;
  style: StyleProp<TextStyle>;
  delay?: number;
  duration?: number;
}) {
  const digits = String(Math.max(0, Math.round(value))).split("").map(Number);

  return (
    <View style={{ flexDirection: "row" }} accessible accessibilityLabel={String(value)}>
      {digits.map((d, i) => (
        // Leftmost digits settle last: reads like a counter rolling up.
        <Digit
          key={`${digits.length}-${i}`}
          digit={d}
          height={height}
          style={style}
          delay={delay + (digits.length - 1 - i) * 90}
          duration={duration}
        />
      ))}
    </View>
  );
}
