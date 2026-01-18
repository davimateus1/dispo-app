import {
  View,
  Text,
  StyleSheet,
  Modal,
  FlatList,
  Pressable,
  Dimensions,
} from "react-native";
import { SvgXml } from "react-native-svg";
import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeProvider";
import { useTranslation } from "react-i18next";
import { AVATARS } from "@/utils/avatars";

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
  const screenWidth = Dimensions.get("window").width;
  const itemSize = (screenWidth - 48) / 3;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>{t("profile.selectAvatar")}</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={28} color={colors.text} />
            </Pressable>
          </View>

          <FlatList
            data={AVATARS}
            numColumns={3}
            scrollEnabled={true}
            contentContainerStyle={styles.gridContent}
            columnWrapperStyle={styles.columnWrapper}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Pressable
                style={[
                  styles.avatarItem,
                  {
                    width: itemSize,
                    height: itemSize,
                  },
                ]}
                onPress={() => {
                  onSelectAvatar(item.id);
                  onClose();
                }}
              >
                <View
                  style={[
                    styles.avatarContainer,
                    selectedAvatarId === item.id && {
                      borderColor: colors.primary,
                      borderWidth: 3,
                    },
                  ]}
                >
                  <SvgXml xml={item.svg} width="100%" height="100%" />
                  {selectedAvatarId === item.id && (
                    <View style={styles.checkMark}>
                      <Ionicons
                        name="checkmark-circle"
                        size={32}
                        color="#4ADE80"
                      />
                    </View>
                  )}
                </View>
                <Text style={styles.avatarName}>{t(`avatars.${item.id}`)}</Text>
              </Pressable>
            )}
          />
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "flex-end",
    },
    container: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: "90%",
      paddingTop: 20,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
    },
    gridContent: {
      paddingHorizontal: 12,
      paddingVertical: 16,
    },
    columnWrapper: {
      justifyContent: "space-between",
      marginBottom: 16,
    },
    avatarItem: {
      alignItems: "center",
      paddingHorizontal: 4,
    },
    avatarContainer: {
      flex: 1,
      width: "100%",
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      borderWidth: 2,
      borderColor: colors.border,
      padding: 8,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 8,
      position: "relative",
    },
    checkMark: {
      position: "absolute",
      bottom: 4,
      right: 4,
    },
    avatarName: {
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: "center",
    },
    footer: {
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    button: {
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    buttonText: {
      color: "white",
      fontSize: 16,
      fontWeight: "600",
    },
  });
