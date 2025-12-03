import React, { useState, useCallback } from "react";
import { StyleSheet, View, Pressable, RefreshControl } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenFlatList } from "@/components/ScreenFlatList";
import { ThemedText } from "@/components/ThemedText";
import { GameCard } from "@/components/GameCard";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { games, getGamesByDate, getUpcomingDates, Game } from "@/utils/nbaData";
import type { ScoresStackParamList } from "@/navigation/types";

type ScoresScreenProps = {
  navigation: NativeStackNavigationProp<ScoresStackParamList, "Scores">;
};

export default function ScoresScreen({ navigation }: ScoresScreenProps) {
  const { theme } = useTheme();
  const dates = getUpcomingDates();
  const [selectedDate, setSelectedDate] = useState(dates[3].date);
  const [refreshing, setRefreshing] = useState(false);

  const filteredGames = getGamesByDate(selectedDate);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const handleGamePress = (gameId: string) => {
    navigation.navigate("GameDetail", { gameId });
  };

  const renderDatePill = ({ item }: { item: { date: string; label: string } }) => {
    const isSelected = item.date === selectedDate;
    return (
      <Pressable
        onPress={() => setSelectedDate(item.date)}
        style={({ pressed }) => [
          styles.datePill,
          {
            backgroundColor: isSelected ? theme.accent : theme.backgroundSecondary,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <ThemedText
          type="small"
          style={[
            styles.datePillText,
            { color: isSelected ? "#FFFFFF" : theme.textSecondary },
          ]}
        >
          {item.label}
        </ThemedText>
      </Pressable>
    );
  };

  const renderHeader = () => (
    <View style={styles.dateSelector}>
      {dates.map((item) => (
        <View key={item.date}>{renderDatePill({ item })}</View>
      ))}
    </View>
  );

  const renderGame = ({ item }: { item: Game }) => (
    <GameCard
      game={item}
      onPress={() => handleGamePress(item.id)}
      style={styles.gameCard}
    />
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <ThemedText type="body" style={{ color: theme.textSecondary }}>
        No games scheduled for this date
      </ThemedText>
    </View>
  );

  return (
    <ScreenFlatList
      data={filteredGames}
      renderItem={renderGame}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={renderHeader}
      ListEmptyComponent={renderEmpty}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={theme.accent}
        />
      }
      ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
      contentContainerStyle={styles.listContent}
    />
  );
}

const styles = StyleSheet.create({
  dateSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  datePill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  datePillText: {
    fontWeight: "600",
  },
  gameCard: {
    marginBottom: 0,
  },
  listContent: {
    paddingBottom: Spacing["2xl"],
  },
  emptyContainer: {
    paddingVertical: Spacing["4xl"],
    alignItems: "center",
  },
});
