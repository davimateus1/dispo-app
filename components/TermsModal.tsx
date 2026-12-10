import React, { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/ThemeProvider";
import { Sheet } from "@/components/Sheet";
import { PrimaryButton } from "@/components/PrimaryButton";

interface TermsModalProps {
  visible: boolean;
  onClose: () => void;
}

type Terms = { title: string; date: string; sections: { title: string; text: string }[] };

export const TermsModal: React.FC<TermsModalProps> = ({ visible, onClose }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const terms = t("common.terms", { returnObjects: true }) as Terms;

  return (
    <Sheet
      visible={visible}
      title={terms.title}
      onClose={onClose}
      footer={<PrimaryButton title={t("common.close")} onPress={onClose} />}
    >
      <Text style={styles.date}>{terms.date}</Text>
      {terms.sections?.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          {/* Bullets are inline in the source text; break them onto lines. */}
          <Text style={styles.text}>{section.text.replace(/\s•\s/g, "\n• ")}</Text>
        </View>
      ))}
    </Sheet>
  );
};

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    date: { fontSize: 13, color: colors.textSecondary, marginBottom: 8 },
    section: { gap: 6, paddingVertical: 10 },
    sectionTitle: { fontSize: 15, fontWeight: "800", color: colors.text },
    text: { fontSize: 14, lineHeight: 21, color: colors.textSecondary },
  });
