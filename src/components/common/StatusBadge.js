import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

export default function StatusBadge({ status }) {
  const config = {
    taken: { bg: colors.successLight, text: colors.success, label: "Taken" },
    skipped: { bg: colors.skippedLight, text: colors.skipped, label: "Skipped" },
    missed: { bg: colors.dangerLight, text: colors.danger, label: "Missed" },
    refill: { bg: colors.warningLight, text: colors.warning, label: "Refill soon" },
  }[status] || { bg: colors.skippedLight, text: colors.textSecondary, label: status };

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.text, { color: config.text }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  text: {
    ...typography.badge,
    fontSize: 13,
    fontWeight: "600",
  },
});
