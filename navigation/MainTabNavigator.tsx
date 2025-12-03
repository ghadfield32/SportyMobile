import React, { useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Platform, StyleSheet, View } from "react-native";
import ScoresStackNavigator from "@/navigation/ScoresStackNavigator";
import StandingsStackNavigator from "@/navigation/StandingsStackNavigator";
import TeamsStackNavigator from "@/navigation/TeamsStackNavigator";
import SettingsStackNavigator from "@/navigation/SettingsStackNavigator";
import { SearchFAB } from "@/components/SearchFAB";
import { SearchModal } from "@/screens/SearchModal";
import { useTheme } from "@/hooks/useTheme";
import type { MainTabParamList, ScoresStackParamList } from "@/navigation/types";

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  const { theme, isDark } = useTheme();
  const [searchVisible, setSearchVisible] = useState(false);

  const handleSelectTeam = (teamId: string) => {
    setSearchVisible(false);
  };

  const handleSelectPlayer = (playerId: string) => {
    setSearchVisible(false);
  };

  return (
    <View style={styles.container}>
      <Tab.Navigator
        initialRouteName="ScoresTab"
        screenOptions={{
          tabBarActiveTintColor: theme.tabIconSelected,
          tabBarInactiveTintColor: theme.tabIconDefault,
          tabBarStyle: {
            position: "absolute",
            backgroundColor: Platform.select({
              ios: "transparent",
              android: theme.backgroundRoot,
            }),
            borderTopWidth: 0,
            elevation: 0,
          },
          tabBarBackground: () =>
            Platform.OS === "ios" ? (
              <BlurView
                intensity={100}
                tint={isDark ? "dark" : "light"}
                style={StyleSheet.absoluteFill}
              />
            ) : null,
          headerShown: false,
        }}
      >
        <Tab.Screen
          name="ScoresTab"
          component={ScoresStackNavigator}
          options={{
            title: "Scores",
            tabBarIcon: ({ color, size }) => (
              <Feather name="activity" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="StandingsTab"
          component={StandingsStackNavigator}
          options={{
            title: "Standings",
            tabBarIcon: ({ color, size }) => (
              <Feather name="list" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="TeamsTab"
          component={TeamsStackNavigator}
          options={{
            title: "Teams",
            tabBarIcon: ({ color, size }) => (
              <Feather name="users" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen
          name="SettingsTab"
          component={SettingsStackNavigator}
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size }) => (
              <Feather name="user" size={size} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
      <SearchFAB onPress={() => setSearchVisible(true)} />
      <SearchModal
        visible={searchVisible}
        onClose={() => setSearchVisible(false)}
        onSelectTeam={handleSelectTeam}
        onSelectPlayer={handleSelectPlayer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
