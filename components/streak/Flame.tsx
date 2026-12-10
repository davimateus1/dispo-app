import { useId } from "react";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";
import type { FlamePalette } from "@/utils/streakTiers";

// Hand-drawn three-layer flame (viewBox 100x120). Static; animate the wrapper.
export const OUTER =
  "M50 4 C60 24 84 40 84 72 C84 99 67 116 50 116 C33 116 16 99 16 72 C16 54 26 43 33 33 C35 45 41 52 47 54 C43 36 45 20 50 4 Z";
export const INNER =
  "M51 38 C58 55 71 64 71 85 C71 102 61 112 50 112 C39 112 29 102 29 87 C29 75 37 68 42 60 C44 68 48 72 52 72 C48 61 48 50 51 38 Z";
export const CORE = "M50 72 C55 81 61 88 61 98 C61 106 56 110 50 110 C44 110 39 106 39 98 C39 89 46 85 50 72 Z";

export function Flame({ palette, size }: { palette: FlamePalette; size: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <Svg width={size} height={size * 1.2} viewBox="0 0 100 120">
      <Defs>
        <LinearGradient id={`o${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={palette.outer[0]} />
          <Stop offset="1" stopColor={palette.outer[1]} />
        </LinearGradient>
        <LinearGradient id={`i${id}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={palette.inner[0]} />
          <Stop offset="1" stopColor={palette.inner[1]} />
        </LinearGradient>
      </Defs>
      <Path d={OUTER} fill={`url(#o${id})`} />
      <Path d={INNER} fill={`url(#i${id})`} />
      <Path d={CORE} fill={palette.core} opacity={0.95} />
    </Svg>
  );
}
