import { View, Text, StyleSheet, FlatList } from "react-native";
import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useEnergyData } from "@/hooks/useEnergyData";
import { SkeletonCard } from "@/components/Skeleton";
import type { EnergyEntry } from "@/types";
import { useTheme } from "@/theme/ThemeProvider";

export default function HistoryScreen() {
  const { entries, refresh } = useEnergyData();
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  useFocusEffect(
    useCallback(() => {
      setIsInitialLoad(false);
      refresh();
    }, [])
  );

  const sortedEntries = [...entries].sort((a, b) => b.timestamp - a.timestamp);

  const getEnergyLevel = (score: number) => {
    if (score >= 7) return { label: "Alta", color: colors.success };
    if (score >= 4) return { label: "Média", color: colors.warning };
    return { label: "Baixa", color: colors.error };
  };

  const getPeriodLabel = (period: string) => {
    const labels = { morning: "Manhã", afternoon: "Tarde", night: "Noite" };
    return labels[period as keyof typeof labels] || period;
  };

  const renderEntry = ({ item }: { item: EnergyEntry }) => {
    const energyLevel = getEnergyLevel(item.score);
    const date = new Date(item.timestamp);

    return (
      <View style={styles.entryCard}>
        <View style={styles.entryHeader}>
          <View>
            <Text style={styles.entryDate}>
              {date.toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </Text>
            <Text style={styles.entryPeriod}>
              {getPeriodLabel(item.period)}
            </Text>
          </View>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreValue}>{item.score}</Text>
            <Text style={[styles.scoreLabel, { color: energyLevel.color }]}>
              {energyLevel.label}
            </Text>
          </View>
        </View>
        {item.comment && <Text style={styles.comment}>{item.comment}</Text>}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Histórico de Disposição</Text>
        <Text style={styles.subtitle}>
          {entries.length} {entries.length === 1 ? "registro" : "registros"}
        </Text>
      </View>

      {isInitialLoad ? (
        <View>
          <SkeletonCard marginVertical={8} />
          <SkeletonCard marginVertical={8} />
          <SkeletonCard marginVertical={8} />
          <SkeletonCard marginVertical={8} />
          <SkeletonCard marginVertical={8} />
        </View>
      ) : sortedEntries.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Nenhum registro ainda</Text>
          <Text style={styles.emptySubtext}>
            Comece a registrar sua disposição para ver seu histórico
          </Text>
        </View>
      ) : (
        <FlatList
          data={sortedEntries}
          renderItem={renderEntry}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 16 },
    title: {
      fontSize: 24,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 4,
    },
    subtitle: { fontSize: 14, color: colors.textSecondary },
    list: { paddingHorizontal: 24, paddingBottom: 24 },
    entryCard: {
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    entryHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    entryDate: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 2,
    },
    entryPeriod: { fontSize: 14, color: colors.textSecondary },
    scoreContainer: { alignItems: "flex-end" },
    scoreValue: { fontSize: 32, fontWeight: "700", color: colors.primary },
    scoreLabel: { fontSize: 12, fontWeight: "600" },
    comment: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 12,
      lineHeight: 20,
    },
    emptyState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 48,
    },
    emptyText: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 8,
    },
    emptySubtext: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
    },
  });
