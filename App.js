import React, { useEffect } from "react";
import { Text, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useFonts, Lora_400Regular, Lora_600SemiBold, Lora_700Bold } from "@expo-google-fonts/lora";
import * as SplashScreen from "expo-splash-screen";

import TodayScreen from "./src/screens/TodayScreen";
import MedicinesScreen from "./src/screens/MedicinesScreen";
import AddMedicineScreen from "./src/screens/AddMedicineScreen";
import HistoryScreen from "./src/screens/HistoryScreen";
import VitalsScreen from "./src/screens/VitalsScreen";
import { colors } from "./src/theme/colors";
import { typography } from "./src/theme/typography";

SplashScreen.preventAutoHideAsync();

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ color }) => {
          let symbol = "⌂";
          if (route.name === "Medicines") symbol = "▣";
          if (route.name === "History") symbol = "◷";
          if (route.name === "Vitals") symbol = "♡";
          return <Text style={{ color, fontSize: 20 }}>{symbol}</Text>;
        },
      })}
    >
      <Tab.Screen name="Today" component={TodayScreen} />
      <Tab.Screen name="Medicines" component={MedicinesScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Vitals" component={VitalsScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Lora_400Regular,
    Lora_600SemiBold,
    Lora_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={TabNavigator} />
        <Stack.Screen name="AddMedicine" component={AddMedicineScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 74,
    paddingTop: 6,
    paddingBottom: 8,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tabLabel: {
    ...typography.tabLabel,
    fontSize: 11,
    marginBottom: 2,
    maxFontSizeMultiplier: 1.3,
  },
});
