import React, { useState } from "react";
import { StyleSheet, View, Pressable, TextInput, Dimensions } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ScreenFlatList } from "@/components/ScreenFlatList";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { teams, Team } from "@/utils/nbaData";
import type { TeamsStackParamList } from "@/navigation/types";

type TeamsScreenProps = {
  navigation: NativeStackNavigationProp<TeamsStackParamList, "Teams">;
};

const SCREEN_WIDTH = Dimensions.get("window").width;
const CARD_GAP = Spacing.md;
const HORIZONTAL_PADDING = Spacing.xl;
const CARD_WIDTH = (SCREEN_WIDTH - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;

export default function TeamsScreen({ navigation }: TeamsScreenProps) {
  const { theme, isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTeams = teams.filter((team) =>
    team.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    team.abbreviation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTeamPress = (teamId: string) => {
    navigation.navigate("TeamDetail", { teamId });
  };

  const renderSearchBar = () => (
    <View style={[styles.searchContainer, { backgroundColor: theme.backgroundSecondary }]}>
      <Feather name="search" size={18} color={theme.textSecondary} />
      <TextInput
        style={[styles.searchInput, { color: theme.text }]}
        placeholder="Search teams..."
        placeholderTextColor={theme.textSecondary}
        value={searchQuery}
        onChangeText={setSearchQuery}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {searchQuery.length > 0 ? (
        <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
          <Feather name="x" size={18} color={theme.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );

  const renderTeamCard = ({ item, index }: { item: Team; index: number }) => {
    const isEven = index % 2 === 0;
    return (
      <Pressable
        onPress={() => handleTeamPress(item.id)}
        style={({ pressed }) => [
          styles.teamCard,
          {
            backgroundColor: item.primaryColor,
            marginRight: isEven ? CARD_GAP : 0,
            opacity: pressed ? 0.8 : 1,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}
      >
        <View style={styles.teamCardContent}>
          <View style={[styles.teamAbbreviation, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <ThemedText type="h3" style={styles.abbreviationText}>
              {item.abbreviation}
            </ThemedText>
          </View>
          <ThemedText type="small" style={styles.teamCardName} numberOfLines={2}>
            {item.name}
          </ThemedText>
          <ThemedText type="caption" style={styles.teamRecord}>
            {item.wins}-{item.losses}
          </ThemedText>
        </View>
      </Pressable>
    );
  };

  return (
    <ScreenFlatList
      data={filteredTeams}
      renderItem={renderTeamCard}
      keyExtractor={(item) => item.id}
      numColumns={2}
      ListHeaderComponent={renderSearchBar}
      contentContainerStyle={styles.listContent}
      columnWrapperStyle={styles.columnWrapper}
      ItemSeparatorComponent={() => <View style={{ height: CARD_GAP }} />}
    />
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.xs,
  },
  listContent: {
    paddingBottom: Spacing["2xl"],
  },
  columnWrapper: {
    justifyContent: "flex-start",
  },
  teamCard: {
    width: CARD_WIDTH,
    aspectRatio: 1,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  teamCardContent: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: "space-between",
  },
  teamAbbreviation: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  abbreviationText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  teamCardName: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  teamRecord: {
    color: "rgba(255,255,255,0.8)",
  },
});
