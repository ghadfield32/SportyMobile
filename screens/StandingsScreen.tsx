import React, { useState } from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getTeamsByConference, Team } from "@/utils/nbaData";
import type { StandingsStackParamList } from "@/navigation/types";

type StandingsScreenProps = {
  navigation: NativeStackNavigationProp<StandingsStackParamList, "Standings">;
};

export default function StandingsScreen({ navigation }: StandingsScreenProps) {
  const { theme } = useTheme();
  const [selectedConference, setSelectedConference] = useState<"Eastern" | "Western">("Eastern");

  const teams = getTeamsByConference(selectedConference);

  const handleTeamPress = (teamId: string) => {
    navigation.navigate("TeamDetail", { teamId });
  };

  const renderConferenceToggle = () => (
    <View style={[styles.toggleContainer, { backgroundColor: theme.backgroundSecondary }]}>
      <Pressable
        onPress={() => setSelectedConference("Eastern")}
        style={({ pressed }) => [
          styles.toggleButton,
          selectedConference === "Eastern" && { backgroundColor: theme.accent },
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <ThemedText
          type="small"
          style={[
            styles.toggleText,
            { color: selectedConference === "Eastern" ? "#FFFFFF" : theme.textSecondary },
          ]}
        >
          Eastern
        </ThemedText>
      </Pressable>
      <Pressable
        onPress={() => setSelectedConference("Western")}
        style={({ pressed }) => [
          styles.toggleButton,
          selectedConference === "Western" && { backgroundColor: theme.accent },
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <ThemedText
          type="small"
          style={[
            styles.toggleText,
            { color: selectedConference === "Western" ? "#FFFFFF" : theme.textSecondary },
          ]}
        >
          Western
        </ThemedText>
      </Pressable>
    </View>
  );

  const renderHeader = () => (
    <View style={[styles.headerRow, { borderBottomColor: theme.border }]}>
      <View style={styles.rankCol}>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          #
        </ThemedText>
      </View>
      <View style={styles.teamCol}>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          Team
        </ThemedText>
      </View>
      <View style={styles.statCol}>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          W
        </ThemedText>
      </View>
      <View style={styles.statCol}>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          L
        </ThemedText>
      </View>
      <View style={styles.statCol}>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          PCT
        </ThemedText>
      </View>
      <View style={styles.statCol}>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          GB
        </ThemedText>
      </View>
    </View>
  );

  const renderTeamRow = (team: Team, index: number) => {
    const isPlayoffSpot = index < 6;
    const isPlayInSpot = index >= 6 && index < 10;

    return (
      <Pressable
        key={team.id}
        onPress={() => handleTeamPress(team.id)}
        style={({ pressed }) => [
          styles.teamRow,
          { 
            borderBottomColor: theme.border,
            opacity: pressed ? 0.7 : 1,
          },
          index === 5 && styles.playoffLine,
          index === 9 && styles.playInLine,
        ]}
      >
        <View style={styles.rankCol}>
          <ThemedText type="body" style={{ fontWeight: "600" }}>
            {index + 1}
          </ThemedText>
        </View>
        <View style={styles.teamCol}>
          <View style={[styles.teamColorDot, { backgroundColor: team.primaryColor }]} />
          <ThemedText type="body" numberOfLines={1} style={styles.teamName}>
            {team.name}
          </ThemedText>
        </View>
        <View style={styles.statCol}>
          <ThemedText type="body" style={{ color: theme.success }}>
            {team.wins}
          </ThemedText>
        </View>
        <View style={styles.statCol}>
          <ThemedText type="body" style={{ color: theme.error }}>
            {team.losses}
          </ThemedText>
        </View>
        <View style={styles.statCol}>
          <ThemedText type="body">
            {team.winPct.toFixed(3).slice(1)}
          </ThemedText>
        </View>
        <View style={styles.statCol}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            {team.gamesBack === 0 ? "-" : team.gamesBack.toFixed(1)}
          </ThemedText>
        </View>
      </Pressable>
    );
  };

  return (
    <ScreenScrollView>
      {renderConferenceToggle()}
      <View style={[styles.tableContainer, { backgroundColor: theme.backgroundDefault }]}>
        {renderHeader()}
        {teams.map((team, index) => renderTeamRow(team, index))}
      </View>
      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.success }]} />
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Playoff Spot (1-6)
          </ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.accent }]} />
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Play-In (7-10)
          </ThemedText>
        </View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  toggleContainer: {
    flexDirection: "row",
    padding: Spacing.xs,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  toggleText: {
    fontWeight: "600",
  },
  tableContainer: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
  },
  teamRow: {
    flexDirection: "row",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
    alignItems: "center",
  },
  playoffLine: {
    borderBottomWidth: 2,
    borderBottomColor: "#2EA043",
  },
  playInLine: {
    borderBottomWidth: 2,
    borderBottomColor: "#1E90FF",
  },
  rankCol: {
    width: 28,
  },
  teamCol: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  statCol: {
    width: 40,
    alignItems: "center",
  },
  teamColorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  teamName: {
    flex: 1,
  },
  legendContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.xl,
    marginTop: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
