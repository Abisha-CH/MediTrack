import React from "react";
import { ScrollView, View, Text, StyleSheet, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { spacing } from "../../theme/spacing";

export default function ScreenContainer({ children, scrollable = true }) {
  const insets = useSafeAreaInsets();

  const content = (
    <View style={styles.innerContent}>
      {children}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          This app is not medical advice. Follow your doctor&apos;s instructions.
        </Text>
      </View>
    </View>
  );

  const containerStyle = [
    styles.outerContainer,
    {
      paddingTop: Math.max(insets.top, spacing.screenVertical),
    },
  ];

  if (!scrollable) {
    return (
      <View style={containerStyle}>
        {content}
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[
        containerStyle,
        { paddingBottom: Math.max(insets.bottom + 80, 96) },
      ]}
      bounces={true}
      showsVerticalScrollIndicator={false}
    >
      {content}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flexGrow: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.screenHorizontal,
    ...(Platform.OS === "web"
      ? {
          width: "100%",
          maxWidth: 480,
          minWidth: 320,
          alignSelf: "center",
        }
      : {}),
  },
  innerContent: {
    flex: 1,
    width: "100%",
  },
  footer: {
    marginTop: 32,
    marginBottom: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: "center",
  },
  footerText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
