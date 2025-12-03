import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getGameById, getTeamById, getTopPerformers } from "@/utils/nbaData";
import type { ScoresStackParamList } from "@/navigation/types";

type GameDetailScreenProps = {
  route: RouteProp<ScoresStackParamList, "GameDetail">;
  navigation: NativeStackNavigationProp<ScoresStackParamList, "GameDetail">;
};

export default function GameDetailScreen({ route, navigation }: GameDetailScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { gameId } = route.params;

  const game = getGameById(gameId);
  const homeTeam = game ? getTeamById(game.homeTeamId) : undefined;
  const awayTeam = game ? getTeamById(game.awayTeamId) : undefined;
  const topPerformers = getTopPerformers(gameId);

  if (!game || !homeTeam || !awayTeam) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText>Game not found</ThemedText>
      </View>
    );
  }

  const isHomeWinning = game.homeScore > game.awayScore;
  const isAwayWinning = game.awayScore > game.homeScore;

  const handleTeamPress = (teamId: string) => {
    navigation.navigate("TeamDetail", { teamId });
  };

  const renderMatchupHeader = () => (
    <View style={[styles.matchupContainer, { backgroundColor: theme.backgroundDefault }]}>
      <StatusBadge status={game.status} quarter={game.quarter} timeRemaining={game.timeRemaining} />
      
      <View style={styles.teamsRow}>
        <Pressable
          style={({ pressed }) => [styles.teamSection, { opacity: pressed ? 0.7 : 1 }]}
          onPress={() => handleTeamPress(awayTeam.id)}
        >
          <View style={[styles.teamLogo, { backgroundColor: awayTeam.primaryColor }]}>
            <ThemedText type="h4" style={styles.teamLogoText}>
              {awayTeam.abbreviation}
            </ThemedText>
          </View>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {awayTeam.name}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            {awayTeam.wins}-{awayTeam.losses}
          </ThemedText>
        </Pressable>

        <View style={styles.scoreSection}>
          {game.status !== "scheduled" ? (
            <>
              <ThemedText
                type="score"
                style={[
                  styles.score,
                  isAwayWinning && game.status === "final" && { color: theme.success },
                ]}
              >
                {game.awayScore}
              </ThemedText>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                -
              </ThemedText>
              <ThemedText
                type="score"
                style={[
                  styles.score,
                  isHomeWinning && game.status === "final" && { color: theme.success },
                ]}
              >
                {game.homeScore}
              </ThemedText>
            </>
          ) : (
            <ThemedText type="h3" style={{ color: theme.textSecondary }}>
              {game.startTime}
            </ThemedText>
          )}
        </View>

        <Pressable
          style={({ pressed }) => [styles.teamSection, { opacity: pressed ? 0.7 : 1 }]}
          onPress={() => handleTeamPress(homeTeam.id)}
        >
          <View style={[styles.teamLogo, { backgroundColor: homeTeam.primaryColor }]}>
            <ThemedText type="h4" style={styles.teamLogoText}>
              {homeTeam.abbreviation}
            </ThemedText>
          </View>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {homeTeam.name}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            {homeTeam.wins}-{homeTeam.losses}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );

  const renderQuarterScores = () => {
    if (game.status === "scheduled") return null;

    const quarters = ["Q1", "Q2", "Q3", "Q4"];
    const displayedQuarters = quarters.slice(0, Math.max(game.homeQuarterScores.length, game.awayQuarterScores.length));

    return (
      <View style={[styles.quarterContainer, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          Quarter Scores
        </ThemedText>
        <View style={styles.quarterTable}>
          <View style={[styles.quarterRow, { borderBottomColor: theme.border }]}>
            <View style={styles.quarterTeamCol} />
            {displayedQuarters.map((q, i) => (
              <View key={q} style={styles.quarterCol}>
                <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                  {q}
                </ThemedText>
              </View>
            ))}
            <View style={styles.quarterCol}>
              <ThemedText type="caption" style={{ color: theme.textSecondary, fontWeight: "600" }}>
                T
              </ThemedText>
            </View>
          </View>

          <View style={[styles.quarterRow, { borderBottomColor: theme.border }]}>
            <View style={styles.quarterTeamCol}>
              <ThemedText type="body" style={{ fontWeight: "600" }}>
                {awayTeam.abbreviation}
              </ThemedText>
            </View>
            {displayedQuarters.map((_, i) => (
              <View key={i} style={styles.quarterCol}>
                <ThemedText type="body">
                  {game.awayQuarterScores[i] ?? "-"}
                </ThemedText>
              </View>
            ))}
            <View style={styles.quarterCol}>
              <ThemedText type="body" style={{ fontWeight: "700" }}>
                {game.awayScore}
              </ThemedText>
            </View>
          </View>

          <View style={styles.quarterRow}>
            <View style={styles.quarterTeamCol}>
              <ThemedText type="body" style={{ fontWeight: "600" }}>
                {homeTeam.abbreviation}
              </ThemedText>
            </View>
            {displayedQuarters.map((_, i) => (
              <View key={i} style={styles.quarterCol}>
                <ThemedText type="body">
                  {game.homeQuarterScores[i] ?? "-"}
                </ThemedText>
              </View>
            ))}
            <View style={styles.quarterCol}>
              <ThemedText type="body" style={{ fontWeight: "700" }}>
                {game.homeScore}
              </ThemedText>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderTopPerformers = () => {
    if (game.status === "scheduled" || topPerformers.length === 0) return null;

    return (
      <View style={[styles.performersContainer, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          Top Performers
        </ThemedText>
        {topPerformers.map((performer, index) => {
          const team = getTeamById(performer.teamId);
          return (
            <View
              key={performer.playerId}
              style={[
                styles.performerRow,
                index < topPerformers.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border },
              ]}
            >
              <View style={styles.performerInfo}>
                <View style={[styles.performerAvatar, { backgroundColor: team?.primaryColor || theme.backgroundSecondary }]}>
                  <ThemedText type="caption" style={{ color: "#FFFFFF", fontWeight: "600" }}>
                    {performer.playerName.split(" ").map(n => n[0]).join("")}
                  </ThemedText>
                </View>
                <View>
                  <ThemedText type="body" style={{ fontWeight: "600" }}>
                    {performer.playerName}
                  </ThemedText>
                  <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                    {team?.abbreviation}
                  </ThemedText>
                </View>
              </View>
              <View style={styles.performerStats}>
                <View style={styles.statItem}>
                  <ThemedText type="body" style={{ fontWeight: "700" }}>
                    {performer.points}
                  </ThemedText>
                  <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                    PTS
                  </ThemedText>
                </View>
                <View style={styles.statItem}>
                  <ThemedText type="body" style={{ fontWeight: "700" }}>
                    {performer.rebounds}
                  </ThemedText>
                  <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                    REB
                  </ThemedText>
                </View>
                <View style={styles.statItem}>
                  <ThemedText type="body" style={{ fontWeight: "700" }}>
                    {performer.assists}
                  </ThemedText>
                  <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                    AST
                  </ThemedText>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <ScreenScrollView
      contentContainerStyle={{ paddingTop: Spacing.xl, paddingBottom: insets.bottom + Spacing.xl }}
    >
      {renderMatchupHeader()}
      {renderQuarterScores()}
      {renderTopPerformers()}
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  matchupContainer: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    alignItems: "center",
  },
  teamsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginTop: Spacing.lg,
  },
  teamSection: {
    alignItems: "center",
    flex: 1,
  },
  teamLogo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  teamLogoText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  scoreSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  score: {
    fontSize: 42,
  },
  quarterContainer: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  quarterTable: {
    width: "100%",
  },
  quarterRow: {
    flexDirection: "row",
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
  },
  quarterTeamCol: {
    width: 60,
  },
  quarterCol: {
    flex: 1,
    alignItems: "center",
  },
  performersContainer: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
  },
  performerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
  },
  performerInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  performerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  performerStats: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  statItem: {
    alignItems: "center",
  },
});
