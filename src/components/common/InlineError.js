import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { typography } from "../../theme/typography";

export default function InlineError({ message = "Could not save. Please try again." }) {
  return (
    <View accessibilityRole="alert" style={styles.container}>
      <Text style={styles.symbol}>!</Text>
      <Text style={[typography.bodyMedium, { color: colors.danger, flex: 1 }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: spacing.borderRadius,
    backgroundColor: colors.dangerLight,
  },
  symbol: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.danger,
  },
});
