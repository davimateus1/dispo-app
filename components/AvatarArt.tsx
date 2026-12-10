import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getAvatar } from "@/utils/avatars";

// Gradient disc + white glyph + soft highlight: one consistent style for every avatar.
export function AvatarArt({ id, size }: { id: string; size: number }) {
  const avatar = getAvatar(id);
  return (
    <LinearGradient
      colors={avatar.colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {/* glossy highlight in the top-left */}
      <View
        style={{
          position: "absolute",
          top: -size * 0.25,
          left: -size * 0.2,
          width: size * 0.9,
          height: size * 0.9,
          borderRadius: size,
          backgroundColor: "rgba(255,255,255,0.18)",
        }}
      />
      <MaterialCommunityIcons name={avatar.icon} size={size * 0.48} color="#FFFFFF" />
    </LinearGradient>
  );
}
