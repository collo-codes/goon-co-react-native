import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { StatusBar } from "react-native";
import { useTheme } from "react-native-paper";

import { HapticTab } from "@/components/haptic-tab";
import TabBar from "@/components/tab-bar";

import { FavouritesProvider } from "@/context/FavouritesContext";

export default function TabLayout() {
  const { colors } = useTheme();

  return (
    <FavouritesProvider>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: "transparent",
          headerShadowVisible: false,
          headerShown: false,
          tabBarButton: HapticTab,
          headerStyle: {
            backgroundColor: colors.background,
            borderWidth: 0,
            height: StatusBar.currentHeight,
          },
        }}
        tabBar={({ descriptors, navigation, state, insets }) => (
          <TabBar
            descriptors={descriptors}
            navigation={navigation}
            state={state}
            insets={insets}
          />
        )}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, focused }) => (
              <Feather
                name="home"
                size={24}
                color={focused ? "#fff" : "#999"}
              />
            ),
            tabBarLabel: "Home",
          }}
        />
        <Tabs.Screen
          name="builder"
          options={{
            title: "Builder",
            tabBarIcon: ({ color, focused }) => (
              <Feather
                name="tool"
                size={24}
                color={focused ? "#fff" : "#999"}
              />
            ),
            tabBarLabel: "Builder",
            tabBarStyle: { display: "none" },
          }}
        />
        <Tabs.Screen
          name="goons"
          options={{
            title: "Goons",
            tabBarIcon: ({ color, focused }) => (
              <Feather
                name="users"
                size={24}
                color={focused ? "#fff" : "#999"}
              />
            ),
            tabBarLabel: "Goons",
          }}
        />
        <Tabs.Screen
          name="favourites"
          options={{
            title: "Favourites",
            tabBarIcon: ({ color, focused }) => (
              <Feather
                name="heart"
                size={24}
                color={focused ? "#fff" : "#999"}
              />
            ),
            tabBarLabel: "Favourites",
          }}
        />
      </Tabs>
    </FavouritesProvider>
  );
}
