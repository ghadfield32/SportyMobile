import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ScoresScreen from "@/screens/ScoresScreen";
import GameDetailScreen from "@/screens/GameDetailScreen";
import TeamDetailScreen from "@/screens/TeamDetailScreen";
import PlayerDetailScreen from "@/screens/PlayerDetailScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";
import type { ScoresStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<ScoresStackParamList>();

export default function ScoresStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
      }}
    >
      <Stack.Screen
        name="Scores"
        component={ScoresScreen}
        options={{
          headerTitle: () => <HeaderTitle title="NBA Scores" />,
        }}
      />
      <Stack.Screen
        name="GameDetail"
        component={GameDetailScreen}
        options={{
          ...getCommonScreenOptions({ theme, isDark, transparent: false }),
          headerTitle: "Game Details",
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
