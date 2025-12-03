import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getPlayerById, getTeamById } from "@/utils/nbaData";
import type { ScoresStackParamList } from "@/navigation/types";

type PlayerDetailScreenProps = {
  route: RouteProp<ScoresStackParamList, "PlayerDetail">;
  navigation: NativeStackNavigationProp<ScoresStackParamList, "PlayerDetail">;
};

export default function PlayerDetailScreen({ route, navigation }: PlayerDetailScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { playerId } = route.params;

  const player = getPlayerById(playerId);
  const team = player ? getTeamById(player.teamId) : undefined;

  if (!player || !team) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText>Player not found</ThemedText>
      </View>
    );
  }

  const handleTeamPress = () => {
    navigation.navigate("TeamDetail", { teamId: player.teamId });
  };

  const renderPlayerHeader = () => (
    <View style={[styles.headerContainer, { backgroundColor: team.primaryColor }]}>
      <View style={styles.avatarContainer}>
        <View style={[styles.avatar, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
          <ThemedText type="h1" style={styles.avatarText}>
            {player.number}
          </ThemedText>
        </View>
      </View>
      <ThemedText type="h2" style={styles.playerName}>
        {player.name}
      </ThemedText>
      <Pressable
        onPress={handleTeamPress}
        style={({ pressed }) => [styles.teamInfo, { opacity: pressed ? 0.7 : 1 }]}
      >
        <ThemedText type="body" style={styles.teamName}>
          {team.name}
        </ThemedText>
      </Pressable>
      <View style={styles.playerMeta}>
        <View style={styles.metaItem}>
          <ThemedText type="caption" style={styles.metaLabel}>
            Position
          </ThemedText>
          <ThemedText type="body" style={styles.metaValue}>
            {player.position}
          </ThemedText>
        </View>
        <View style={[styles.metaDivider, { backgroundColor: "rgba(255,255,255,0.3)" }]} />
        <View style={styles.metaItem}>
          <ThemedText type="caption" style={styles.metaLabel}>
            Height
          </ThemedText>
          <ThemedText type="body" style={styles.metaValue}>
            {player.height}
          </ThemedText>
        </View>
        <View style={[styles.metaDivider, { backgroundColor: "rgba(255,255,255,0.3)" }]} />
        <View style={styles.metaItem}>
          <ThemedText type="caption" style={styles.metaLabel}>
            Weight
          </ThemedText>
          <ThemedText type="body" style={styles.metaValue}>
            {player.weight} lbs
          </ThemedText>
        </View>
      </View>
    </View>
  );

  const renderSeasonStats = () => (
    <View style={[styles.statsContainer, { backgroundColor: theme.backgroundDefault }]}>
      <ThemedText type="h4" style={styles.sectionTitle}>
        Season Stats
      </ThemedText>
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <ThemedText type="h2" style={styles.statValue}>
            {player.ppg.toFixed(1)}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            PPG
          </ThemedText>
        </View>
        <View style={styles.statCard}>
          <ThemedText type="h2" style={styles.statValue}>
            {player.rpg.toFixed(1)}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            RPG
          </ThemedText>
        </View>
        <View style={styles.statCard}>
          <ThemedText type="h2" style={styles.statValue}>
            {player.apg.toFixed(1)}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            APG
          </ThemedText>
        </View>
        <View style={styles.statCard}>
          <ThemedText type="h2" style={styles.statValue}>
            {player.fgPct.toFixed(1)}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            FG%
          </ThemedText>
        </View>
      </View>
    </View>
  );

  const renderShootingSplits = () => (
    <View style={[styles.shootingContainer, { backgroundColor: theme.backgroundDefault }]}>
      <ThemedText type="h4" style={styles.sectionTitle}>
        Shooting Splits
      </ThemedText>
      <View style={styles.shootingStats}>
        <View style={styles.shootingRow}>
          <ThemedText type="body">Field Goal %</ThemedText>
          <View style={styles.shootingBarContainer}>
            <View
              style={[
                styles.shootingBar,
                { width: `${player.fgPct}%`, backgroundColor: theme.accent },
              ]}
            />
          </View>
          <ThemedText type="body" style={{ fontWeight: "600", width: 50, textAlign: "right" }}>
            {player.fgPct.toFixed(1)}%
          </ThemedText>
        </View>
        <View style={styles.shootingRow}>
          <ThemedText type="body">3-Point %</ThemedText>
          <View style={styles.shootingBarContainer}>
            <View
              style={[
                styles.shootingBar,
                { width: `${player.threePct}%`, backgroundColor: theme.success },
              ]}
            />
          </View>
          <ThemedText type="body" style={{ fontWeight: "600", width: 50, textAlign: "right" }}>
            {player.threePct.toFixed(1)}%
          </ThemedText>
        </View>
        <View style={styles.shootingRow}>
          <ThemedText type="body">Free Throw %</ThemedText>
          <View style={styles.shootingBarContainer}>
            <View
              style={[
                styles.shootingBar,
                { width: `${player.ftPct}%`, backgroundColor: team.primaryColor },
              ]}
            />
          </View>
          <ThemedText type="body" style={{ fontWeight: "600", width: 50, textAlign: "right" }}>
            {player.ftPct.toFixed(1)}%
          </ThemedText>
        </View>
      </View>
    </View>
  );

  return (
    <ScreenScrollView
      contentContainerStyle={{ paddingTop: Spacing.xl, paddingBottom: insets.bottom + Spacing.xl }}
    >
      {renderPlayerHeader()}
      {renderSeasonStats()}
      {renderShootingSplits()}
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerContainer: {
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  avatarContainer: {
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 48,
  },
  playerName: {
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  teamInfo: {
    marginBottom: Spacing.lg,
  },
  teamName: {
    color: "rgba(255,255,255,0.8)",
  },
  playerMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  metaItem: {
    alignItems: "center",
    paddingHorizontal: Spacing.md,
  },
  metaLabel: {
    color: "rgba(255,255,255,0.6)",
    marginBottom: Spacing.xs,
  },
  metaValue: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  metaDivider: {
    width: 1,
    height: 30,
  },
  statsContainer: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  statCard: {
    width: "50%",
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  statValue: {
    marginBottom: Spacing.xs,
  },
  shootingContainer: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
  },
  shootingStats: {
    gap: Spacing.lg,
  },
  shootingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  shootingBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: "rgba(128,128,128,0.2)",
    borderRadius: 4,
    overflow: "hidden",
  },
  shootingBar: {
    height: "100%",
    borderRadius: 4,
  },
});
