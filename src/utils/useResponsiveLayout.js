import { useWindowDimensions } from "react-native";

export function useResponsiveLayout() {
  const { width } = useWindowDimensions();

  const isCompact = width < 360;
  const isRegular = width >= 360 && width <= 430;
  const isWide = width > 430;

  let mode = "regular";
  if (isCompact) mode = "compact";
  if (isWide) mode = "wide";

  return {
    width,
    mode,
    isCompact,
    isRegular,
    isWide,
  };
}
