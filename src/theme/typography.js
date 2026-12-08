import { Platform } from "react-native";

const fontFamily = {
  serif: "Lora_700Bold",
  serifSemi: "Lora_600SemiBold",
  sans: Platform.select({ ios: "System", android: "Roboto", default: "sans-serif" }),
};

export const typography = {
  display: {
    fontFamily: fontFamily.serif,
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  heading: {
    fontFamily: fontFamily.serif,
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  subheading: {
    fontFamily: fontFamily.serif,
    fontSize: 19,
    fontWeight: "600",
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: fontFamily.sans,
    fontSize: 16,
    fontWeight: "400",
    lineHeight: 24,
  },
  bodySmall: {
    fontFamily: fontFamily.sans,
    fontSize: 14,
    fontWeight: "400",
    lineHeight: 20,
  },
  label: {
    fontFamily: fontFamily.sans,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  caption: {
    fontFamily: fontFamily.sans,
    fontSize: 12,
    fontWeight: "400",
    lineHeight: 16,
  },
  button: {
    fontFamily: fontFamily.sans,
    fontSize: 17,
    fontWeight: "700",
    lineHeight: 24,
  },
  badge: {
    fontFamily: fontFamily.sans,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  tabLabel: {
    fontFamily: fontFamily.sans,
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
  },
};
