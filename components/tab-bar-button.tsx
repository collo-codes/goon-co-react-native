import { Feather } from "@expo/vector-icons";
import { NavigationRoute, ParamListBase } from "@react-navigation/native";
import React, { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import { useTheme } from "react-native-paper";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

type TabBarButtonProps = {
  onPress: () => void;
  onLongPress: () => void;
  isFocused: boolean;
  label: any;
  route: NavigationRoute<ParamListBase, string>;
};

const TabBarButton = ({
  onPress,
  onLongPress,
  isFocused,
  route,
  label,
}: TabBarButtonProps) => {
  const { dark } = useTheme();

  const scale = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(isFocused ? 1 : 0, { duration: 350 });
  }, [scale, isFocused]);

  const animatedTextStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scale.value, [0, 1], [1, 0]);
    return {
      opacity,
    };
  });

  const animatedIconStyle = useAnimatedStyle(() => {
    const scaleValue = interpolate(scale.value, [0, 1], [1, 1.2]);
    const top = interpolate(scale.value, [0, 1], [0, 8]);

    return {
      transform: [{ scale: scaleValue }],
      top,
    };
  });

  return (
    <Pressable
      key={route.key}
      accessibilityRole="button"
      onPress={onPress}
      onLongPress={onLongPress}
      style={{
        flex: 1,
        gap: 3,
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 8,
      }}
    >
      {route.name === "index" && (
        <Animated.View style={animatedIconStyle}>
          <Feather
            style={{
              color: "white",
              fontSize: 24,
            }}
            name="home"
          />
        </Animated.View>
      )}
      {route.name === "builder" && (
        <Animated.View style={animatedIconStyle}>
          <Feather
            style={{
              color: "white",
              fontSize: 24,
            }}
            name="tool"
          />
        </Animated.View>
      )}
      {route.name === "goons" && (
        <Animated.View style={animatedIconStyle}>
          <Feather
            style={{
              color: "white",
              fontSize: 24,
            }}
            name="users"
          />
        </Animated.View>
      )}
      {route.name === "favourites" && (
        <Animated.View style={animatedIconStyle}>
          <Feather
            style={{
              color: "white",
              fontSize: 24,
            }}
            name="heart"
          />
        </Animated.View>
      )}
      <Animated.Text style={[animatedTextStyle, { color: "white" }]}>
        {label.toString()}
      </Animated.Text>
    </Pressable>
  );
};

export default TabBarButton;

const styles = StyleSheet.create({});
