import { View, Text, StyleSheet, Pressable } from "react-native";
import { useEffect, useMemo, useState } from "react";
import Animated, { ZoomIn } from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { AVATARS } from "@/utils/avatars";
import { AvatarArt } from "@/components/AvatarArt";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Sheet } from "@/components/Sheet";

interface AvatarSelectorProps {
  visible: boolean;
  selectedAvatarId: string;
  onSelectAvatar: (avatarId: string) => void;
  onClose: () => void;
}

export function AvatarSelector({
  visible,
  selectedAvatarId,
  onSelectAvatar,
  onClose,
}: AvatarSelectorProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors), [colors]);
  // Preview locally; only commit on confirm.
  const [picked, setPicked] = useState(selectedAvatarId);

  useEffect(() => {
    if (visible) setPicked(selectedAvatarId);
  }, [visible, selectedAvatarId]);

  return (
    <Sheet
      visible={visible}
      title={t("profile.selectAvatar")}
      onClose={onClose}
      footer={
        <PrimaryButton
          title={t("profile.useAvatar")}
          onPress={() => {
            onSelectAvatar(picked);
            onClose();
          }}
          disabled={picked === selectedAvatarId}
        />
      }
    >
      <View style={styles.preview}>
        <Animated.View key={picked} entering={ZoomIn.duration(220)}>
          <AvatarArt id={picked} size={96} />
        </Animated.View>
        <Text style={styles.previewName}>{t(`avatars.${picked}`)}</Text>
      </View>
      <View style={styles.grid}>
        {AVATARS.map((a) => {
          const selected = a.id === picked;
          return (
            <Pressable
              key={a.id}
              onPress={() => setPicked(a.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={t(`avatars.${a.id}`)}
              style={styles.item}
            >
              <View style={[styles.ring, selected && { borderColor: colors.primary }]}>
                <AvatarArt id={a.id} size={58} />
              </View>
              <Text
                style={[styles.name, selected && { color: colors.primary, fontWeight: "700" }]}
                numberOfLines={1}
              >
                {t(`avatars.${a.id}`)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Sheet>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    preview: { alignItems: "center", gap: 8, paddingVertical: 12 },
    previewName: { fontSize: 16, fontWeight: "700", color: colors.text },
    grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -8 },
    item: { width: "25%", alignItems: "center", gap: 6, paddingVertical: 8 },
    ring: { padding: 3, borderRadius: 40, borderWidth: 2.5, borderColor: "transparent" },
    name: { fontSize: 12, color: colors.textSecondary, maxWidth: 76 },
  });
