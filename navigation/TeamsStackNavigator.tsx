import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import TeamsScreen from "@/screens/TeamsScreen";
import TeamDetailScreen from "@/screens/TeamDetailScreen";
import PlayerDetailScreen from "@/screens/PlayerDetailScreen";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";
import type { TeamsStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<TeamsStackParamList>();

export default function TeamsStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
      }}
    >
      <Stack.Screen
        name="Teams"
        component={TeamsScreen}
        options={{
          headerTitle: "Teams",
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
