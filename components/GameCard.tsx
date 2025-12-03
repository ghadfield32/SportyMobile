import React from "react";
import { StyleSheet, View, Pressable, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Game, getTeamById } from "@/utils/nbaData";

interface GameCardProps {
  game: Game;
  onPress: () => void;
  style?: ViewStyle;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function GameCard({ game, onPress, style }: GameCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const homeTeam = getTeamById(game.homeTeamId);
  const awayTeam = getTeamById(game.awayTeamId);

  const isHomeWinning = game.homeScore > game.awayScore;
  const isAwayWinning = game.awayScore > game.homeScore;

  const winningColor = game.status === "final"
    ? isHomeWinning
      ? homeTeam?.primaryColor
      : isAwayWinning
      ? awayTeam?.primaryColor
      : undefined
    : game.status === "live"
    ? theme.live
    : undefined;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  if (!homeTeam || !awayTeam) return null;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundDefault,
          borderLeftColor: winningColor || "transparent",
          borderLeftWidth: winningColor ? 4 : 0,
        },
        animatedStyle,
        style,
      ]}
    >
      <View style={styles.cardContent}>
        <View style={styles.teamsContainer}>
          <View style={styles.teamRow}>
            <View style={styles.teamInfo}>
              <View style={[styles.teamLogo, { backgroundColor: awayTeam.primaryColor }]}>
                <ThemedText type="caption" style={styles.teamLogoText}>
                  {awayTeam.abbreviation}
                </ThemedText>
              </View>
              <View>
                <ThemedText
                  type="body"
                  style={[
                    styles.teamName,
                    isAwayWinning && game.status === "final" && { fontWeight: "700" },
                  ]}
                >
                  {awayTeam.name}
                </ThemedText>
                <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                  {awayTeam.wins}-{awayTeam.losses}
                </ThemedText>
              </View>
            </View>
            {game.status !== "scheduled" ? (
              <ThemedText
                type="h3"
                style={[
                  styles.score,
                  isAwayWinning && game.status === "final" && { color: theme.success },
                ]}
              >
                {game.awayScore}
              </ThemedText>
            ) : null}
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.teamRow}>
            <View style={styles.teamInfo}>
              <View style={[styles.teamLogo, { backgroundColor: homeTeam.primaryColor }]}>
                <ThemedText type="caption" style={styles.teamLogoText}>
                  {homeTeam.abbreviation}
                </ThemedText>
              </View>
              <View>
                <ThemedText
                  type="body"
                  style={[
                    styles.teamName,
                    isHomeWinning && game.status === "final" && { fontWeight: "700" },
                  ]}
                >
                  {homeTeam.name}
                </ThemedText>
                <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                  {homeTeam.wins}-{homeTeam.losses}
                </ThemedText>
              </View>
            </View>
            {game.status !== "scheduled" ? (
              <ThemedText
                type="h3"
                style={[
                  styles.score,
                  isHomeWinning && game.status === "final" && { color: theme.success },
                ]}
              >
                {game.homeScore}
              </ThemedText>
            ) : null}
          </View>
        </View>

        <View style={styles.statusContainer}>
          <StatusBadge
            status={game.status}
            quarter={game.quarter}
            timeRemaining={game.timeRemaining}
          />
          {game.status === "scheduled" ? (
            <ThemedText type="body" style={styles.startTime}>
              {game.startTime}
            </ThemedText>
          ) : null}
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  cardContent: {
    padding: Spacing.md,
  },
  teamsContainer: {
    gap: Spacing.sm,
  },
  teamRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  teamInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  teamLogo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  teamLogoText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 11,
  },
  teamName: {
    fontWeight: "500",
  },
  score: {
    minWidth: 44,
    textAlign: "right",
  },
  divider: {
    height: 1,
    marginVertical: Spacing.xs,
  },
  statusContainer: {
    marginTop: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  startTime: {
    fontWeight: "600",
  },
});
