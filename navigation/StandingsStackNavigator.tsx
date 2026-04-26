import React from "react";
import { Pressable } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import StandingsScreen from "@/screens/StandingsScreen";
import TeamDetailScreen from "@/screens/TeamDetailScreen";
import PlayerDetailScreen from "@/screens/PlayerDetailScreen";
import BacktestAnalysisScreen from "@/screens/BacktestAnalysisScreen";
import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { getCommonScreenOptions } from "@/navigation/screenOptions";
import type { StandingsStackParamList } from "@/navigation/types";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

const Stack = createNativeStackNavigator<StandingsStackParamList>();

export default function StandingsStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
      }}
    >
      <Stack.Screen
        name="Standings"
        component={StandingsScreen}
        options={({ navigation }: { navigation: NativeStackNavigationProp<StandingsStackParamList, "Standings"> }) => ({
          headerTitle: "Standings",
          headerRight: () => (
            <Pressable
              onPress={() => navigation.navigate("BacktestAnalysis")}
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, paddingHorizontal: 8 })}
            >
              <ThemedText type="small" style={{ color: theme.accent, fontWeight: "600" }}>
                Backtest
              </ThemedText>
            </Pressable>
          ),
        })}
      />
      <Stack.Screen
        name="TeamDetail"
        component={TeamDetailScreen}
        options={{
          ...getCommonScreenOptions({ theme, isDark, transparent: false }),
          headerTitle: "Team",
        }}
      />
      <Stack.Screen
        name="PlayerDetail"
        component={PlayerDetailScreen}
        options={{
          ...getCommonScreenOptions({ theme, isDark, transparent: false }),
          headerTitle: "Player",
        }}
      />
      <Stack.Screen
        name="BacktestAnalysis"
        component={BacktestAnalysisScreen}
        options={{
          ...getCommonScreenOptions({ theme, isDark, transparent: false }),
          headerTitle: "Backtest Analysis",
        }}
      />
    </Stack.Navigator>
  );
}
