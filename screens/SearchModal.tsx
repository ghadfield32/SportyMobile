import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Modal,
  TextInput,
  Pressable,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { teams, players, Team, Player } from "@/utils/nbaData";

interface SearchModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectTeam: (teamId: string) => void;
  onSelectPlayer: (playerId: string) => void;
}

type SearchResult = 
  | { type: "team"; data: Team }
  | { type: "player"; data: Player };

export function SearchModal({
  visible,
  onClose,
  onSelectTeam,
  onSelectPlayer,
}: SearchModalProps) {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");

  const getResults = (): SearchResult[] => {
    if (searchQuery.trim().length < 2) return [];

    const query = searchQuery.toLowerCase();
    
    const teamResults: SearchResult[] = teams
      .filter(
        (team) =>
          team.name.toLowerCase().includes(query) ||
          team.abbreviation.toLowerCase().includes(query)
      )
      .slice(0, 5)
      .map((team) => ({ type: "team", data: team }));

    const playerResults: SearchResult[] = players
      .filter((player) => player.name.toLowerCase().includes(query))
      .slice(0, 5)
      .map((player) => ({ type: "player", data: player }));

    return [...teamResults, ...playerResults];
  };

  const results = getResults();

  const handleSelect = (result: SearchResult) => {
    setSearchQuery("");
    onClose();
    if (result.type === "team") {
      onSelectTeam(result.data.id);
    } else {
      onSelectPlayer(result.data.id);
    }
  };

  const renderResult = ({ item }: { item: SearchResult }) => {
    if (item.type === "team") {
      const team = item.data;
      return (
        <Pressable
          onPress={() => handleSelect(item)}
          style={({ pressed }) => [
            styles.resultRow,
            { borderBottomColor: theme.border, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <View style={[styles.resultIcon, { backgroundColor: team.primaryColor }]}>
            <ThemedText type="caption" style={{ color: "#FFFFFF", fontWeight: "700" }}>
              {team.abbreviation}
            </ThemedText>
          </View>
          <View style={styles.resultInfo}>
            <ThemedText type="body">{team.name}</ThemedText>
            <ThemedText type="caption" style={{ color: theme.textSecondary }}>
              {team.conference} Conference
            </ThemedText>
          </View>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>
      );
    } else {
      const player = item.data;
      const team = teams.find((t) => t.id === player.teamId);
      return (
        <Pressable
          onPress={() => handleSelect(item)}
          style={({ pressed }) => [
            styles.resultRow,
            { borderBottomColor: theme.border, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <View style={[styles.resultIcon, { backgroundColor: team?.primaryColor || theme.backgroundSecondary }]}>
            <ThemedText type="caption" style={{ color: "#FFFFFF", fontWeight: "700" }}>
              {player.number}
            </ThemedText>
          </View>
          <View style={styles.resultInfo}>
            <ThemedText type="body">{player.name}</ThemedText>
            <ThemedText type="caption" style={{ color: theme.textSecondary }}>
              {team?.name} - {player.position}
            </ThemedText>
          </View>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>
      );
    }
  };

  const handleClose = () => {
    setSearchQuery("");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <View style={[styles.searchBar, { backgroundColor: theme.backgroundSecondary }]}>
            <Feather name="search" size={20} color={theme.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Search teams and players..."
              placeholderTextColor={theme.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
            />
            {searchQuery.length > 0 ? (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <Feather name="x-circle" size={18} color={theme.textSecondary} />
              </Pressable>
            ) : null}
          </View>
          <Pressable
            onPress={handleClose}
            style={({ pressed }) => [styles.cancelButton, { opacity: pressed ? 0.7 : 1 }]}
          >
            <ThemedText type="body" style={{ color: theme.accent }}>
              Cancel
            </ThemedText>
          </Pressable>
        </View>

        {searchQuery.length < 2 ? (
          <View style={styles.emptyState}>
            <Feather name="search" size={48} color={theme.textSecondary} style={{ opacity: 0.5 }} />
            <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
              Search for NBA teams and players
            </ThemedText>
          </View>
        ) : results.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="frown" size={48} color={theme.textSecondary} style={{ opacity: 0.5 }} />
            <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
              No results found
            </ThemedText>
          </View>
        ) : (
          <FlatList
            data={results}
            renderItem={renderResult}
            keyExtractor={(item) =>
              item.type === "team" ? `team-${item.data.id}` : `player-${item.data.id}`
            }
            contentContainerStyle={styles.resultsList}
            keyboardShouldPersistTaps="handled"
          />
        )}
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.xs,
  },
  cancelButton: {
    paddingVertical: Spacing.sm,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 100,
  },
  resultsList: {
    paddingHorizontal: Spacing.lg,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    gap: Spacing.md,
  },
  resultIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  resultInfo: {
    flex: 1,
  },
});
