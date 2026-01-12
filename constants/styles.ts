import { Platform, StatusBar, ViewStyle } from "react-native";

export const containerStyles: ViewStyle = {
  flex: 1,
  paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 80,
};

export const flexStyles: ViewStyle = {
  alignItems: "center",
  justifyContent: "space-between",
  flexDirection: "row",
};

export const HORIZONTAL_PADDING = 16;

export const PRIMARY_COLOUR = "#c1121f";
