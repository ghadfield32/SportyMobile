import React, { useState, useEffect } from "react";
import { StyleSheet, View, Pressable, Switch, Image } from "react-native";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { teams } from "@/utils/nbaData";

const FAVORITE_TEAMS_KEY = "@nba_favorite_teams";

export default function SettingsScreen() {
  const { theme, isDark } = useTheme();
  const [favoriteTeams, setFavoriteTeams] = useState<string[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [liveScoresEnabled, setLiveScoresEnabled] = useState(true);

  useEffect(() => {
    loadFavoriteTeams();
  }, []);

  const loadFavoriteTeams = async () => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITE_TEAMS_KEY);
      if (stored) {
        setFavoriteTeams(JSON.parse(stored));
      }
    } catch (error) {
      console.log("Error loading favorite teams:", error);
    }
  };

  const toggleFavoriteTeam = async (teamId: string) => {
    try {
      const newFavorites = favoriteTeams.includes(teamId)
        ? favoriteTeams.filter((id) => id !== teamId)
        : [...favoriteTeams, teamId];
      setFavoriteTeams(newFavorites);
      await AsyncStorage.setItem(FAVORITE_TEAMS_KEY, JSON.stringify(newFavorites));
    } catch (error) {
      console.log("Error saving favorite teams:", error);
    }
  };

  const renderSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <ThemedText type="caption" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        {title}
      </ThemedText>
      <View style={[styles.sectionContent, { backgroundColor: theme.backgroundDefault }]}>
        {children}
      </View>
    </View>
  );

  const renderSettingRow = (
    icon: string,
    title: string,
    value: boolean,
    onToggle: (value: boolean) => void
  ) => (
    <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
      <View style={styles.settingLeft}>
        <View style={[styles.iconContainer, { backgroundColor: theme.backgroundSecondary }]}>
          <Feather name={icon as any} size={18} color={theme.accent} />
        </View>
        <ThemedText type="body">{title}</ThemedText>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: theme.backgroundTertiary, true: theme.accent }}
        thumbColor="#FFFFFF"
      />
    </View>
  );

  return (
    <ScreenScrollView>
      <View style={styles.avatarContainer}>
        <View style={[styles.avatar, { backgroundColor: theme.backgroundSecondary }]}>
          <Feather name="user" size={48} color={theme.textSecondary} />
        </View>
        <ThemedText type="h3" style={styles.displayName}>
          NBA Fan
        </ThemedText>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {favoriteTeams.length} favorite team{favoriteTeams.length !== 1 ? "s" : ""}
        </ThemedText>
      </View>

      {renderSection(
        "NOTIFICATIONS",
        <>
          {renderSettingRow("bell", "Push Notifications", notificationsEnabled, setNotificationsEnabled)}
          {renderSettingRow("activity", "Live Score Updates", liveScoresEnabled, setLiveScoresEnabled)}
        </>
      )}

      {renderSection(
        "FAVORITE TEAMS",
        <View style={styles.teamsGrid}>
          {teams.slice(0, 10).map((team) => {
            const isFavorite = favoriteTeams.includes(team.id);
            return (
              <Pressable
                key={team.id}
                onPress={() => toggleFavoriteTeam(team.id)}
                style={({ pressed }) => [
                  styles.teamChip,
                  {
                    backgroundColor: isFavorite ? team.primaryColor : theme.backgroundSecondary,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <ThemedText
                  type="caption"
                  style={{ color: isFavorite ? "#FFFFFF" : theme.text, fontWeight: "600" }}
                >
                  {team.abbreviation}
                </ThemedText>
                {isFavorite ? (
                  <Feather name="check" size={12} color="#FFFFFF" style={styles.checkIcon} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      )}

      {renderSection(
        "APP INFO",
        <View style={styles.infoContainer}>
          <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
            <ThemedText type="body">Version</ThemedText>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              1.0.0
            </ThemedText>
          </View>
          <View style={styles.infoRow}>
            <ThemedText type="body">Build</ThemedText>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              2024.12.03
            </ThemedText>
          </View>
        </View>
      )}

      <View style={styles.footer}>
        <Image
          source={require("../assets/images/icon.png")}
          style={styles.footerIcon}
          resizeMode="contain"
        />
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          NBA Scores
        </ThemedText>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  avatarContainer: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  displayName: {
    marginBottom: Spacing.xs,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  sectionContent: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  teamsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  teamChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  checkIcon: {
    marginLeft: Spacing.xs,
  },
  infoContainer: {
    padding: 0,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
  },
  footer: {
    alignItems: "center",
    paddingVertical: Spacing["2xl"],
    gap: Spacing.sm,
  },
  footerIcon: {
    width: 40,
    height: 40,
    opacity: 0.5,
  },
});
