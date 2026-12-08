import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

export default function MedicalDisclaimer() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Note: This app is not medical advice. Follow your doctor's instructions.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  text: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
});
