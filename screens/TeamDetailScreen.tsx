import React, { useState } from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getTeamById, getPlayersByTeam, games } from "@/utils/nbaData";
import PlayoffStrategyCard from "@/components/PlayoffStrategyCard";
import type { ScoresStackParamList } from "@/navigation/types";

type TeamDetailScreenProps = {
  route: RouteProp<ScoresStackParamList, "TeamDetail">;
  navigation: NativeStackNavigationProp<ScoresStackParamList, "TeamDetail">;
};

type TabType = "roster" | "schedule" | "stats" | "strategy";

export default function TeamDetailScreen({ route, navigation }: TeamDetailScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { teamId } = route.params;
  const [activeTab, setActiveTab] = useState<TabType>("roster");

  const team = getTeamById(teamId);
  const players = getPlayersByTeam(teamId);
  const teamGames = games.filter(g => g.homeTeamId === teamId || g.awayTeamId === teamId).slice(0, 5);

  if (!team) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText>Team not found</ThemedText>
      </View>
    );
  }

  const handlePlayerPress = (playerId: string) => {
    navigation.navigate("PlayerDetail", { playerId });
  };

  const renderHero = () => (
    <View style={[styles.heroContainer, { backgroundColor: team.primaryColor }]}>
      <View style={styles.heroContent}>
        <View style={styles.teamLogoLarge}>
          <ThemedText type="h1" style={styles.teamLogoText}>
            {team.abbreviation}
          </ThemedText>
        </View>
        <ThemedText type="h2" style={styles.heroTeamName}>
          {team.name}
        </ThemedText>
        <View style={styles.heroStats}>
          <View style={styles.heroStatItem}>
            <ThemedText type="h3" style={styles.heroStatValue}>
              {team.wins}
            </ThemedText>
            <ThemedText type="caption" style={styles.heroStatLabel}>
              Wins
            </ThemedText>
          </View>
          <View style={[styles.heroStatDivider, { backgroundColor: "rgba(255,255,255,0.3)" }]} />
          <View style={styles.heroStatItem}>
            <ThemedText type="h3" style={styles.heroStatValue}>
              {team.losses}
            </ThemedText>
            <ThemedText type="caption" style={styles.heroStatLabel}>
              Losses
            </ThemedText>
          </View>
          <View style={[styles.heroStatDivider, { backgroundColor: "rgba(255,255,255,0.3)" }]} />
          <View style={styles.heroStatItem}>
            <ThemedText type="h3" style={styles.heroStatValue}>
              {team.winPct.toFixed(3).slice(1)}
            </ThemedText>
            <ThemedText type="caption" style={styles.heroStatLabel}>
              PCT
            </ThemedText>
          </View>
        </View>
      </View>
    </View>
  );

  const renderTabs = () => (
    <View style={[styles.tabsContainer, { backgroundColor: theme.backgroundDefault }]}>
      {(["roster", "schedule", "stats", "strategy"] as TabType[]).map((tab) => (
        <Pressable
          key={tab}
          onPress={() => setActiveTab(tab)}
          style={({ pressed }) => [
            styles.tab,
            activeTab === tab && { borderBottomColor: theme.accent, borderBottomWidth: 2 },
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <ThemedText
            type="body"
            style={[
              styles.tabText,
              { color: activeTab === tab ? theme.accent : theme.textSecondary },
            ]}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );

  const renderRoster = () => (
    <View style={[styles.sectionContainer, { backgroundColor: theme.backgroundDefault }]}>
      {players.length === 0 ? (
        <View style={styles.emptyState}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            No roster data available
          </ThemedText>
        </View>
      ) : (
        players.map((player, index) => (
          <Pressable
            key={player.id}
            onPress={() => handlePlayerPress(player.id)}
            style={({ pressed }) => [
              styles.playerRow,
              index < players.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border },
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View style={styles.playerInfo}>
              <View style={[styles.playerAvatar, { backgroundColor: team.primaryColor }]}>
                <ThemedText type="body" style={{ color: "#FFFFFF", fontWeight: "700" }}>
                  {player.number}
                </ThemedText>
              </View>
              <View>
                <ThemedText type="body" style={{ fontWeight: "600" }}>
                  {player.name}
                </ThemedText>
                <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                  {player.position} | {player.height}
                </ThemedText>
              </View>
            </View>
            <View style={styles.playerStats}>
              <ThemedText type="body" style={{ fontWeight: "600" }}>
                {player.ppg.toFixed(1)}
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                PPG
              </ThemedText>
            </View>
            <Feather name="chevron-right" size={20} color={theme.textSecondary} />
          </Pressable>
        ))
      )}
    </View>
  );

  const renderSchedule = () => (
    <View style={[styles.sectionContainer, { backgroundColor: theme.backgroundDefault }]}>
      {teamGames.length === 0 ? (
        <View style={styles.emptyState}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            No scheduled games
          </ThemedText>
        </View>
      ) : (
        teamGames.map((game, index) => {
          const isHome = game.homeTeamId === teamId;
          const opponent = getTeamById(isHome ? game.awayTeamId : game.homeTeamId);
          const didWin = game.status === "final" && 
            ((isHome && game.homeScore > game.awayScore) || (!isHome && game.awayScore > game.homeScore));
          const didLose = game.status === "final" && 
            ((isHome && game.homeScore < game.awayScore) || (!isHome && game.awayScore < game.homeScore));
          
          return (
            <View
              key={game.id}
              style={[
                styles.scheduleRow,
                index < teamGames.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border },
              ]}
            >
              <View style={styles.scheduleLeft}>
                <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                  {game.date}
                </ThemedText>
                <ThemedText type="body">
                  {isHome ? "vs" : "@"} {opponent?.abbreviation}
                </ThemedText>
              </View>
              <View style={styles.scheduleRight}>
                {game.status === "final" ? (
                  <View style={styles.resultContainer}>
                    <ThemedText
                      type="body"
                      style={{
                        color: didWin ? theme.success : didLose ? theme.error : theme.text,
                        fontWeight: "600",
                      }}
                    >
                      {didWin ? "W" : "L"}
                    </ThemedText>
                    <ThemedText type="body">
                      {isHome ? `${game.homeScore}-${game.awayScore}` : `${game.awayScore}-${game.homeScore}`}
                    </ThemedText>
                  </View>
                ) : game.status === "live" ? (
                  <View style={[styles.liveBadge, { backgroundColor: theme.live }]}>
                    <ThemedText type="caption" style={{ color: "#FFFFFF", fontWeight: "600" }}>
                      LIVE
                    </ThemedText>
                  </View>
                ) : (
                  <ThemedText type="body" style={{ color: theme.textSecondary }}>
                    {game.startTime}
                  </ThemedText>
                )}
              </View>
            </View>
          );
        })
      )}
    </View>
  );

  const renderStats = () => (
    <View style={[styles.sectionContainer, { backgroundColor: theme.backgroundDefault }]}>
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <ThemedText type="h3">{team.wins}</ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Wins
          </ThemedText>
        </View>
        <View style={styles.statCard}>
          <ThemedText type="h3">{team.losses}</ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Losses
          </ThemedText>
        </View>
        <View style={styles.statCard}>
          <ThemedText type="h3">{team.streak}</ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Streak
          </ThemedText>
        </View>
        <View style={styles.statCard}>
          <ThemedText type="h3">{team.lastTen}</ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Last 10
          </ThemedText>
        </View>
      </View>
      <View style={[styles.conferenceInfo, { borderTopColor: theme.border }]}>
        <View style={styles.conferenceRow}>
          <ThemedText type="body">Conference</ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            {team.conference}
          </ThemedText>
        </View>
        <View style={styles.conferenceRow}>
          <ThemedText type="body">Division</ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            {team.division}
          </ThemedText>
        </View>
        <View style={styles.conferenceRow}>
          <ThemedText type="body">Games Back</ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            {team.gamesBack === 0 ? "-" : team.gamesBack.toFixed(1)}
          </ThemedText>
        </View>
      </View>
    </View>
  );

  return (
    <ScreenScrollView
      contentContainerStyle={{ paddingTop: Spacing.xl, paddingBottom: insets.bottom + Spacing.xl }}
    >
      {renderHero()}
      {renderTabs()}
      {activeTab === "roster" && renderRoster()}
      {activeTab === "schedule" && renderSchedule()}
      {activeTab === "stats" && renderStats()}
      {activeTab === "strategy" && <PlayoffStrategyCard teamId={teamId} />}
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  heroContainer: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    marginBottom: Spacing.lg,
  },
  heroContent: {
    padding: Spacing.xl,
    alignItems: "center",
  },
  teamLogoLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  teamLogoText: {
    color: "#FFFFFF",
  },
  heroTeamName: {
    color: "#FFFFFF",
    marginBottom: Spacing.lg,
    textAlign: "center",
  },
  heroStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroStatItem: {
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  heroStatValue: {
    color: "#FFFFFF",
  },
  heroStatLabel: {
    color: "rgba(255,255,255,0.7)",
  },
  heroStatDivider: {
    width: 1,
    height: 40,
  },
  tabsContainer: {
    flexDirection: "row",
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
    overflow: "hidden",
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: "center",
  },
  tabText: {
    fontWeight: "600",
  },
  sectionContainer: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  emptyState: {
    padding: Spacing["2xl"],
    alignItems: "center",
  },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
  },
  playerInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  playerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  playerStats: {
    alignItems: "center",
    marginRight: Spacing.md,
  },
  scheduleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.md,
  },
  scheduleLeft: {
    gap: Spacing.xs,
  },
  scheduleRight: {
    alignItems: "flex-end",
  },
  resultContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  liveBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: Spacing.md,
  },
  statCard: {
    width: "50%",
    padding: Spacing.md,
    alignItems: "center",
  },
  conferenceInfo: {
    borderTopWidth: 1,
    paddingTop: Spacing.md,
  },
  conferenceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
});
