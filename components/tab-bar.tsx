import { PRIMARY_COLOUR } from "@/constants/styles";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { BlurView } from "expo-blur";
import React, { useEffect, useState } from "react";
import { LayoutChangeEvent, StyleSheet } from "react-native";
import { useTheme } from "react-native-paper";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import TabBarButton from "./tab-bar-button";

const TabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const focusedRoute = state.routes[state.index];
  const focusedDescriptor = descriptors[focusedRoute.key];
  const focusedOptions = focusedDescriptor.options;

  const [dimensions, setDimensions] = useState({ width: 100, height: 32 });

  const { dark } = useTheme();

  const tabPositionX = useSharedValue(0);

  const buttonWidth = dimensions.width / state.routes.length;

  const onTabBarLayout = (event: LayoutChangeEvent) => {
    setDimensions({
      width: event.nativeEvent.layout.width,
      height: event.nativeEvent.layout.height,
    });
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: tabPositionX.value - buttonWidth * 1.5 }],
    };
  });

  useEffect(() => {
    tabPositionX.value = withSpring(buttonWidth * state.index, {
      duration: 400,
    });
  }, [state.index, buttonWidth, tabPositionX]);

  if ((focusedOptions.tabBarStyle as any)?.display === "none") {
    return null;
  }

  return (
    <BlurView
      intensity={20}
      tint={dark ? "dark" : "light"}
      onLayout={onTabBarLayout}
      style={{
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        position: "absolute",
        bottom: 20,
        marginHorizontal: 35,
        borderRadius: 35,
        backgroundColor: "rgba(42, 38, 57, 1)",
        overflow: "hidden",
        borderCurve: "continuous",
        shadowColor: "black",
        shadowOffset: { width: 0, height: 10 },
        shadowRadius: 10,
        shadowOpacity: 0.1,
        paddingVertical: 4,
        paddingHorizontal: 8,
      }}
    >
      <Animated.View
        style={[
          animatedStyle,
          {
            backgroundColor: PRIMARY_COLOUR,
            borderRadius: 32,
            position: "absolute",
            height: dimensions.height - 10,
            width: buttonWidth - 16,
          },
        ]}
      />
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined && options.tabBarLabel !== ""
            ? options.tabBarLabel
            : options.title !== undefined && options.title !== ""
            ? options.title
            : route.name;

        const isFocused = state.index === index;

        const onPress = () => {
          tabPositionX.value = withSpring(buttonWidth * index, {
            duration: 400,
          });

          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: "tabLongPress",
            target: route.key,
          });
        };

        return (
          <TabBarButton
            label={label}
            isFocused={isFocused}
            onLongPress={onLongPress}
            onPress={onPress}
            route={route}
            key={route.key}
          />
        );
      })}
    </BlurView>
  );
};

export default TabBar;

const styles = StyleSheet.create({});
