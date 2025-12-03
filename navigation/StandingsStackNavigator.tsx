import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import StandingsScreen from "@/screens/StandingsScreen";
import TeamDetailScreen from "@/screens/TeamDetailScreen";
import PlayerDetailScreen from "@/screens/PlayerDetailScreen";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";
import type { StandingsStackParamList } from "@/navigation/types";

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
        options={{
          headerTitle: "Standings",
        }}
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
    </Stack.Navigator>
  );
}
