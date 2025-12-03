import React from "react";
import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface StatusBadgeProps {
  status: "scheduled" | "live" | "final";
  quarter?: number;
  timeRemaining?: string;
}

export function StatusBadge({ status, quarter, timeRemaining }: StatusBadgeProps) {
  const { theme } = useTheme();

  const getStatusText = () => {
    switch (status) {
      case "live":
        return `Q${quarter} ${timeRemaining}`;
      case "final":
        return "Final";
      case "scheduled":
        return "Scheduled";
      default:
        return "";
    }
  };

  const getStatusStyle = () => {
    switch (status) {
      case "live":
        return {
          backgroundColor: theme.live,
          textColor: "#FFFFFF",
        };
      case "final":
        return {
          backgroundColor: "transparent",
          textColor: theme.textSecondary,
          borderColor: theme.border,
          borderWidth: 1,
        };
      case "scheduled":
        return {
          backgroundColor: "transparent",
          textColor: theme.textSecondary,
          borderColor: theme.border,
          borderWidth: 1,
        };
      default:
        return {
          backgroundColor: theme.backgroundSecondary,
          textColor: theme.text,
        };
    }
  };

  const statusStyle = getStatusStyle();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: statusStyle.backgroundColor,
          borderColor: statusStyle.borderColor,
          borderWidth: statusStyle.borderWidth || 0,
        },
      ]}
    >
      {status === "live" ? <View style={styles.liveDot} /> : null}
      <ThemedText
        type="caption"
        style={[styles.badgeText, { color: statusStyle.textColor }]}
      >
        {getStatusText()}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
  },
  badgeText: {
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
